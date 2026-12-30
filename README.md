# MindStep — Youth Mental Health Awareness Survey Website (v9)

A private, anonymous mental health awareness survey and resource hub for Indian students aged 12 to 22.

## Files Included
- `index.html` — Full-screen auto-sliding rectangle hero photos of co-ed Indian school and college students (both boys and girls, 7 unique photo shoots with zero duplicates), bottom-aligned text overlay, age & consent flow, survey, results, resources, and early signs (`?v=9` cache-busting)
- `styles.css` — Soft rounded typography (Nunito & Nunito Sans), full-screen edge-to-edge rectangle hero, smooth panels
- `questions.js` — Standalone survey questions file (edit this file when your team's final questions are ready)
- `app.js` — Auto-sliding hero carousel, survey engine, sorting logic, breathing tool, and helpline directory

## Updating Survey Questions Later
1. Open `questions.js`.
2. Set `SHOW_PLACEHOLDER_NOTICE: false`.
3. Replace the questions inside `"12-14"`, `"15-17"`, and `"18-22"` with your team's final questions.
4. Commit and push the updated file to GitHub.
