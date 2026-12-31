import { checkEnv } from "../../server/auth.js";

/* Minimum anonymous responses required before public domain breakdowns unlock.
   Set to 1 while testing, or 5-10 for live school/college outreach. */
const MIN_RESPONSES_FOR_STATS = 5;

export async function onRequestGet(context) {
  if (!context.env.DB) {
    return Response.json(
      { ok: false, message: "Database not bound. Bind 'mindstep-db' as 'DB' in Cloudflare Pages Settings." },
      { status: 500 }
    );
  }

  try {
    const summary = await context.env.DB
      .prepare(`
        SELECT
          COUNT(*) AS total,
          SUM(CASE WHEN age_group = '12-14' THEN 1 ELSE 0 END) AS age_12_14,
          SUM(CASE WHEN age_group = '15-17' THEN 1 ELSE 0 END) AS age_15_17,
          SUM(CASE WHEN age_group = '18-22' THEN 1 ELSE 0 END) AS age_18_22,
          SUM(CASE WHEN q5_status = 'School student' THEN 1 ELSE 0 END) AS status_school,
          SUM(CASE WHEN q5_status = 'College student' THEN 1 ELSE 0 END) AS status_college,
          SUM(CASE WHEN q5_status = 'Working' THEN 1 ELSE 0 END) AS status_working,
          SUM(CASE WHEN q5_status = 'Other' THEN 1 ELSE 0 END) AS status_other,
          ROUND(AVG((q6 + q7 + q8 + q9 + q10) / 5.0), 2) AS avg_mood,
          ROUND(AVG((q11 + q12 + q13 + q14) / 4.0), 2) AS avg_interest,
          ROUND(AVG((q15 + q16 + q17 + q18) / 4.0), 2) AS avg_sleep_energy,
          ROUND(AVG((q19 + q20 + q21 + q22) / 4.0), 2) AS avg_self_others,
          ROUND(AVG((q23 + q24 + q25) / 3.0), 2) AS avg_daily_life,
          ROUND(AVG((q6 + q7 + q8 + q9 + q10 + q11 + q12 + q13 + q14 + q15 + q16 + q17 + q18 + q19 + q20 + q21 + q22 + q23 + q24 + q25) / 20.0), 2) AS avg_overall
        FROM responses
      `)
      .first();

    const total = Number(summary && summary.total ? summary.total : 0);

    if (total < MIN_RESPONSES_FOR_STATS) {
      return Response.json({
        ok: true,
        ready: false,
        total,
        min_required: MIN_RESPONSES_FOR_STATS
      });
    }

    return Response.json({
      ok: true,
      ready: true,
      total,
      min_required: MIN_RESPONSES_FOR_STATS,
      avg_overall: Number(summary.avg_overall || 0),
      age_groups: {
        "12-14": Number(summary.age_12_14 || 0),
        "15-17": Number(summary.age_15_17 || 0),
        "18-22": Number(summary.age_18_22 || 0)
      },
      student_status: {
        "School student": Number(summary.status_school || 0),
        "College student": Number(summary.status_college || 0),
        "Working": Number(summary.status_working || 0),
        "Other": Number(summary.status_other || 0)
      },
      domains: [
        { id: "mood", title: "Mood and feelings", avg: Number(summary.avg_mood || 0) },
        { id: "interest", title: "Interest and motivation", avg: Number(summary.avg_interest || 0) },
        { id: "sleep_energy", title: "Sleep, energy and focus", avg: Number(summary.avg_sleep_energy || 0) },
        { id: "self_others", title: "How you feel about yourself and others", avg: Number(summary.avg_self_others || 0) },
        { id: "daily_life", title: "Daily life and handling problems", avg: Number(summary.avg_daily_life || 0) }
      ]
    });
  } catch (err) {
    return Response.json(
      { ok: false, message: "Could not load statistics. Make sure schema.sql has been executed in D1." },
      { status: 500 }
    );
  }
}
