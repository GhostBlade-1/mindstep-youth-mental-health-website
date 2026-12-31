import { getSessionFromRequest, computeUserHash, checkEnv } from "../../server/auth.js";

const AGE_BOUNDS = {
  "12-14": [12, 14],
  "15-17": [15, 17],
  "18-22": [18, 22]
};

/* Allowlists for Section A categorical questions.
   NOTE: Verify ALLOWED_Q2 and ALLOWED_Q4 match the exact `options` strings in your questions.js. */
const ALLOWED_Q2 = new Set([
  "Female",
  "Male",
  "Non-binary / Other",
  "Other",
  "Prefer not to say",
  "Skipped"
]);

const ALLOWED_Q4 = new Set([
  "Parents/guardians",
  "Family",
  "Hostel",
  "PG / Rented room",
  "Relatives",
  "Alone",
  "Other"
]);

const ALLOWED_Q5 = new Set([
  "School student",
  "College student",
  "Working",
  "Other"
]);

export async function onRequestPost(context) {
  const envError = checkEnv(context.env);
  if (envError) {
    return Response.json({ ok: false, message: envError }, { status: 500 });
  }

  const session = await getSessionFromRequest(context.request, context.env.SESSION_SECRET);
  if (!session) {
    return Response.json(
      { ok: false, message: "Please sign in with your email before submitting." },
      { status: 401 }
    );
  }

  let userRow = null;

  try {
    userRow = await context.env.DB
      .prepare("SELECT id, email, has_submitted FROM users WHERE id = ?")
      .bind(session.uid)
      .first();

    if (!userRow) {
      return Response.json({ ok: false, message: "Account not found. Please sign in again." }, { status: 401 });
    }

    if (userRow.has_submitted) {
      return Response.json(
        {
          ok: false,
          duplicate: true,
          message: "One response per email has already been recorded for this account."
        },
        { status: 409 }
      );
    }

    const d = await context.request.json();
    const ageGroup = String(d.age_group || "");
    const bounds = AGE_BOUNDS[ageGroup];
    if (!bounds) {
      return Response.json({ ok: false, message: "Invalid age group." }, { status: 400 });
    }

    // Require explicit voluntary consent, plus guardian consent for under-18 participants
    const isUnder18 = ageGroup === "12-14" || ageGroup === "15-17";
    const voluntaryConsent = d.voluntary_consent === true;
    const guardianConsent = d.guardian_consent === true;

    if (!voluntaryConsent) {
      return Response.json(
        { ok: false, message: "Voluntary consent is required before submitting." },
        { status: 400 }
      );
    }

    if (isUnder18 && !guardianConsent) {
      return Response.json(
        { ok: false, message: "Parent or guardian consent is required for participants under 18." },
        { status: 400 }
      );
    }

    // Validate Q1 age strictly against selected age_group bounds
    const q1Str = d.q1_age === undefined || d.q1_age === null ? "" : String(d.q1_age).trim();
    const q1Age = /^\d+$/.test(q1Str) ? Number(q1Str) : NaN;
    if (!Number.isInteger(q1Age) || q1Age < bounds[0] || q1Age > bounds[1]) {
      return Response.json(
        { ok: false, message: `Age (Q1) must be between ${bounds[0]} and ${bounds[1]} for age group ${ageGroup}.` },
        { status: 400 }
      );
    }

    // Validate Q2, Q4, Q5 strictly against listed values
    const rawQ2 = String(d.q2_gender ?? "").trim();
    const q2Gender = rawQ2 === "" ? "Skipped" : rawQ2;
    const q4LivingWith = String(d.q4_living_with ?? "").trim();
    const q5Status = String(d.q5_student_status ?? "").trim();

    if (!ALLOWED_Q2.has(q2Gender)) {
      return Response.json({ ok: false, message: "Invalid value for Q2." }, { status: 400 });
    }
    if (!ALLOWED_Q4.has(q4LivingWith)) {
      return Response.json({ ok: false, message: "Invalid value for Q4." }, { status: 400 });
    }
    if (!ALLOWED_Q5.has(q5Status)) {
      return Response.json({ ok: false, message: "Invalid value for Q5." }, { status: 400 });
    }

    // Validate Q6..Q25 scores are integers 0..4
    const scores = [];
    for (let i = 6; i <= 25; i++) {
      const val = Number(d[`q${i}`]);
      if (!Number.isInteger(val) || val < 0 || val > 4) {
        return Response.json({ ok: false, message: `Invalid response for Q${i}.` }, { status: 400 });
      }
      scores.push(val);
    }

    const userHash = await computeUserHash(userRow.email, context.env.SESSION_SECRET);

    // Check responses table too (double guard against race conditions)
    const existingResp = await context.env.DB
      .prepare("SELECT id FROM responses WHERE user_hash = ?")
      .bind(userHash)
      .first();

    if (existingResp) {
      await context.env.DB
        .prepare("UPDATE users SET has_submitted = 1 WHERE id = ?")
        .bind(userRow.id)
        .run();

      return Response.json(
        {
          ok: false,
          duplicate: true,
          message: "One response per email has already been recorded for this account."
        },
        { status: 409 }
      );
    }

    const nowIso = new Date().toISOString();

    const insertStmt = context.env.DB
      .prepare(`
        INSERT INTO responses (
          user_hash, created_at, voluntary_consent, guardian_consent, consent_timestamp,
          age_group, q1_age, q2_gender, q3_class, q4_living_with, q5_status,
          q6, q7, q8, q9, q10, q11, q12, q13, q14, q15, q16, q17, q18, q19, q20, q21, q22, q23, q24, q25
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .bind(
        userHash,
        nowIso,
        1,
        isUnder18 ? 1 : 0,
        nowIso,
        ageGroup,
        q1Age,
        q2Gender,
        String(d.q3_class_or_year || "").slice(0, 60),
        q4LivingWith,
        q5Status,
        ...scores
      );

    const markStmt = context.env.DB
      .prepare("UPDATE users SET has_submitted = 1 WHERE id = ?")
      .bind(userRow.id);

    await context.env.DB.batch([insertStmt, markStmt]);

    return Response.json({ ok: true, saved: true }, { status: 201 });
  } catch (err) {
    const errText = `${err && err.message ? err.message : ""} ${err && err.cause && err.cause.message ? err.cause.message : ""}`;
    if (/UNIQUE constraint failed.*user_hash|SQLITE_CONSTRAINT_UNIQUE/i.test(errText)) {
      if (userRow && userRow.id) {
        await context.env.DB
          .prepare("UPDATE users SET has_submitted = 1 WHERE id = ?")
          .bind(userRow.id)
          .run()
          .catch(() => {});
      }
      return Response.json(
        {
          ok: false,
          duplicate: true,
          message: "One response per email has already been recorded for this account."
        },
        { status: 409 }
      );
    }

    return Response.json(
      { ok: false, message: "Could not save response. Please try again." },
      { status: 500 }
    );
  }
}
