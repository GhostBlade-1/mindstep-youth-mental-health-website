# MindStep — Student Well-Being Survey Website (v10)

A private, anonymous mental health awareness website and 25-question Easy English Student Well-Being Survey for Indian students aged 12 to 22, built directly on top of v9.

## What Is Included in v10
- `index.html` — Preserves all 7 unique co-ed Indian school and college student photos from v9 (zero duplicates, both boys and girls), full-screen auto-sliding rectangle hero with bottom-aligned text overlay, alternating awareness rows, age & consent gate (with under-18 guardian permission), 6-step grouped 25-question survey, non-diagnostic 5-domain reflection summary, breathing tool, Early Signs guide, and `?v=10` cache-busting.
- `styles.css` — Soft rounded panels, Nunito & Nunito Sans typography, `object-position: center 22%` portrait framing, mobile-friendly 0–4 Likert scale buttons, and full-width responsive layout.
- `questions.js` — Complete 25-question Preliminary Student Well-Being Questionnaire (Section A: Q1–Q5, Section B: Q6–Q25 across 5 domains on a 0–4 scale) plus research and use notes.
- `app.js` — 6-step grouped survey engine, validation, non-diagnostic 5-domain summary, supportive helpline banner trigger, anonymous pilot CSV export, breathing timer, and India/Pune helpline directory.

## Research & Ethics Notice
This preliminary questionnaire is an early research draft and is **not** a medical test or diagnostic tool. Have a qualified mental-health professional review the items before formal research or screening use.

## Editing Questions After Review
Open `questions.js` to adjust wording, options, or domain groupings — the survey pages, results breakdown, and CSV export update automatically.
