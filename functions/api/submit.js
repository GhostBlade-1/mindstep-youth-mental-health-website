import { getSessionFromRequest, computeUserHash, checkEnv } from "../../server/auth.js";

const VALID_AGE_GROUPS = new Set(["12-14", "15-17", "18-22"]);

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

  try {
    const userRow = await context.env.DB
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
    if (!VALID_AGE_GROUPS.has(ageGroup)) {
      return Response.json({ ok: false, message: "Invalid age group." }, { status: 400 });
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

    const insertStmt = context.env.DB
      .prepare(`
        INSERT INTO responses (
          user_hash, created_at, age_group, q1_age, q2_gender, q3_class, q4_living_with, q5_status,
          q6, q7, q8, q9, q10, q11, q12, q13, q14, q15, q16, q17, q18, q19, q20, q21, q22, q23, q24, q25
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .bind(
        userHash,
        new Date().toISOString(),
        ageGroup,
        Number(d.q1_age) || null,
        String(d.q2_gender || "Skipped").slice(0, 40),
        String(d.q3_class_or_year || "").slice(0, 60),
        String(d.q4_living_with || "").slice(0, 40),
        String(d.q5_student_status || "").slice(0, 40),
        ...scores
      );

    const markStmt = context.env.DB
      .prepare("UPDATE users SET has_submitted = 1 WHERE id = ?")
      .bind(userRow.id);

    await context.env.DB.batch([insertStmt, markStmt]);

    return Response.json({ ok: true, saved: true }, { status: 201 });
  } catch (err) {
    return Response.json(
      { ok: false, message: "Could not save response. Please try again." },
      { status: 500 }
    );
  }
}
