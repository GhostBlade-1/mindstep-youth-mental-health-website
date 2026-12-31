-- MindStep v11 — Cloudflare D1 Database Schema
-- Run this once in Cloudflare Dashboard -> D1 -> mindstep-db -> Console

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL,
  has_submitted INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS responses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_hash TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL,
  age_group TEXT NOT NULL,
  q1_age INTEGER,
  q2_gender TEXT,
  q3_class TEXT,
  q4_living_with TEXT,
  q5_status TEXT,
  q6 INTEGER, q7 INTEGER, q8 INTEGER, q9 INTEGER, q10 INTEGER,
  q11 INTEGER, q12 INTEGER, q13 INTEGER, q14 INTEGER,
  q15 INTEGER, q16 INTEGER, q17 INTEGER, q18 INTEGER,
  q19 INTEGER, q20 INTEGER, q21 INTEGER, q22 INTEGER,
  q23 INTEGER, q24 INTEGER, q25 INTEGER
);

CREATE INDEX IF NOT EXISTS idx_responses_age_group ON responses(age_group);
