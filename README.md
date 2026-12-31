# MindStep — Student Well-Being Survey Website (v11)

Full-stack student well-being awareness website built on **Cloudflare Pages + Cloudflare D1** with email login (strictly 1 response per email), a 25-question Easy English survey, and a live anonymous Statistics page.

## Files Included
- `index.html`, `styles.css`, `questions.js`, `app.js` — Frontend preserving all 7 unique co-ed Indian student photos from v9/v10, email login/sign-up screen, 6-step grouped 25-question survey, non-diagnostic 5-domain summary, live Statistics page, breathing tool, and India/Pune helplines (`?v=11`).
- `schema.sql` — SQLite schema for Cloudflare D1 (`users` and `responses` tables).
- `server/auth.js` — Native Web Crypto PBKDF2 password hashing, SHA-256 email hashing, and HMAC-SHA256 `HttpOnly` session cookies (zero external npm packages).
- `functions/api/register.js` — `POST /api/register`
- `functions/api/login.js` — `POST /api/login`
- `functions/api/logout.js` — `POST /api/logout`
- `functions/api/me.js` — `GET /api/me`
- `functions/api/submit.js` — `POST /api/submit` (enforces 1 response per email and stores answers under a one-way `user_hash`)
- `functions/api/stats.js` — `GET /api/stats` (returns aggregated group statistics only; unlocks full charts after 5 responses)

## Cloudflare Pages Setup Checklist
1. Create a D1 database named `mindstep-db` in Cloudflare Dashboard -> **Storage & Databases -> D1 SQL Database**.
2. Open `mindstep-db` -> **Console** and run the contents of `schema.sql`.
3. In your Cloudflare Pages project -> **Settings -> Bindings**, bind `mindstep-db` with Variable name `DB`.
4. In **Settings -> Variables and Secrets**, add an encrypted secret named `SESSION_SECRET` (any random 32+ character string).
5. Push these files to your GitHub `main` branch so Cloudflare Pages deploys both the frontend and `functions/api/*`.
