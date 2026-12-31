-- MindStep v11 -> v12 D1 Migration
-- Run once against your existing remote mindstep-db:
-- npx wrangler d1 execute mindstep-db --remote --file=./migration_v12.sql --yes

ALTER TABLE responses ADD COLUMN voluntary_consent INTEGER NOT NULL DEFAULT 0;
ALTER TABLE responses ADD COLUMN guardian_consent INTEGER NOT NULL DEFAULT 0;
ALTER TABLE responses ADD COLUMN consent_timestamp TEXT;

CREATE TABLE IF NOT EXISTS stats_snapshots (
  batch_count INTEGER PRIMARY KEY,
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS rate_limits (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  reset_at INTEGER NOT NULL
);
