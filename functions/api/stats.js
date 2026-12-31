/* Publish aggregated figures only in batches of 10 new responses,
   reusing the same stored snapshot until the next multiple of 10,
   and hiding any group count below 5. */

const BATCH_SIZE = 10;
const MIN_GROUP_COUNT = 5;

function maskGroupCount(value) {
  const count = Number(value || 0);
  return count < MIN_GROUP_COUNT ? null : count;
}

export async function onRequestGet(context) {
  if (!context.env.DB) {
    return Response.json(
      { ok: false, message: "Database not bound. Bind 'mindstep-db' as 'DB' in Cloudflare Pages Settings." },
      { status: 500 }
    );
  }

  try {
    const countRow = await context.env.DB
      .prepare("SELECT COUNT(*) AS total FROM responses")
      .first();

    const rawTotal = Number(countRow && countRow.total ? countRow.total : 0);
    const batchCount = Math.floor(rawTotal / BATCH_SIZE) * BATCH_SIZE;

    if (batchCount < BATCH_SIZE) {
      return Response.json({
        ok: true,
        ready: false,
        min_required: BATCH_SIZE,
        batch_size: BATCH_SIZE,
        min_group_count: MIN_GROUP_COUNT
      });
    }

    // Reuse existing immutable snapshot for this batch until the next multiple of 10
    const cached = await context.env.DB
      .prepare("SELECT payload_json FROM stats_snapshots WHERE batch_count = ?")
      .bind(batchCount)
      .first();

    if (cached && cached.payload_json) {
      return new Response(cached.payload_json, {
        status: 200,
        headers: { "Content-Type": "application/json" }
      });
    }

    // Build snapshot strictly over the first `batchCount` rows so later responses cannot shift it
    const summary = await context.env.DB
      .prepare(`
        WITH batch AS (
          SELECT * FROM responses ORDER BY id ASC LIMIT ?
        )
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
        FROM batch
      `)
      .bind(batchCount)
      .first();

    const createdAt = new Date().toISOString();

    const payload = {
      ok: true,
      ready: true,
      total: batchCount,
      min_required: BATCH_SIZE,
      batch_size: BATCH_SIZE,
      min_group_count: MIN_GROUP_COUNT,
      snapshot_at: createdAt,
      avg_overall: Number(summary && summary.avg_overall ? summary.avg_overall : 0),
      age_groups: {
        "12-14": maskGroupCount(summary && summary.age_12_14),
        "15-17": maskGroupCount(summary && summary.age_15_17),
        "18-22": maskGroupCount(summary && summary.age_18_22)
      },
      student_status: {
        "School student": maskGroupCount(summary && summary.status_school),
        "College student": maskGroupCount(summary && summary.status_college),
        "Working": maskGroupCount(summary && summary.status_working),
        "Other": maskGroupCount(summary && summary.status_other)
      },
      domains: [
        { id: "mood", title: "Mood and feelings", avg: Number(summary && summary.avg_mood ? summary.avg_mood : 0) },
        { id: "interest", title: "Interest and motivation", avg: Number(summary && summary.avg_interest ? summary.avg_interest : 0) },
        { id: "sleep_energy", title: "Sleep, energy and focus", avg: Number(summary && summary.avg_sleep_energy ? summary.avg_sleep_energy : 0) },
        { id: "self_others", title: "How you feel about yourself and others", avg: Number(summary && summary.avg_self_others ? summary.avg_self_others : 0) },
        { id: "daily_life", title: "Daily life and handling problems", avg: Number(summary && summary.avg_daily_life ? summary.avg_daily_life : 0) }
      ]
    };

    const payloadJson = JSON.stringify(payload);

    await context.env.DB
      .prepare("INSERT OR IGNORE INTO stats_snapshots (batch_count, payload_json, created_at) VALUES (?, ?, ?)")
      .bind(batchCount, payloadJson, createdAt)
      .run();

    // Return the canonical stored row in case two requests generated the snapshot concurrently
    const stored = await context.env.DB
      .prepare("SELECT payload_json FROM stats_snapshots WHERE batch_count = ?")
      .bind(batchCount)
      .first();

    return new Response((stored && stored.payload_json) || payloadJson, {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch (err) {
    return Response.json(
      { ok: false, message: "Could not load statistics. Make sure schema.sql / migration_v12.sql has been executed in D1." },
      { status: 500 }
    );
  }
}
