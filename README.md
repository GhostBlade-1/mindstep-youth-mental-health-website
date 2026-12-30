# MindStep — Youth Mental Health Awareness Website

A private, anonymous mental health awareness check-in and resource hub built for young people aged **12 to 22** (college EDI project).

## What Is Inside This Folder
- `index.html` — The main website pages (Home, Age & Consent Check, Questionnaire, Results, Resources, Early Signs)
- `styles.css` — Calming, mobile-friendly design
- `questions.js` — **The ONLY file you need to edit when your teammate finishes the final questions**
- `app.js` — Handles the check-in flow, sorting students into 4 supportive zones, breathing tool, and mental health resources

## How to Upload Your Team's Final Questions Later
1. Open `questions.js`.
2. Change `SHOW_PLACEHOLDER_NOTICE: true` to `SHOW_PLACEHOLDER_NOTICE: false`.
3. Replace the sample questions under `"12-14"`, `"15-17"`, and `"18-22"` with your team's approved questions.
4. Save and push to GitHub — the website automatically recalculates scores for any number of questions.

## How to Publish Free on GitHub Pages
1. Push all files in this folder to a public GitHub repository (make sure `index.html` is in the main root folder).
2. In your GitHub repository, go to **Settings → Pages**.
3. Under **Branch**, select `main` and `/ (root)`, then click **Save**.
4. Wait ~1 minute and your free live link (`https://<your-username>.github.io/<repo-name>/`) will be active!
