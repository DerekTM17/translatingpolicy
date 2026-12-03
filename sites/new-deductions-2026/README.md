# Four New Deductions, Tax Year 2026

A one-page calculator for translating.policy. Tips, overtime, interest on a new U.S.-assembled car, and being 65 or older each got a new federal deduction for 2025 through 2028 (claimed on Schedule 1-A). Readers type their income and amounts and see what each deduction is worth in federal income tax on the return they file in early 2027.

Felt impact first: "A server single at $45,000 with $12,000 in tips keeps $1,440 more." Mechanics second: caps, income phaseouts, the overtime premium rule and the file-jointly rule.

Proposed subdomain: `newdeductions.translatingpolicy.com` (pending Derek's call).

## Data sources

All figures live in `src/data/deductions.json`; each source is listed in `src/data/sources.json` and on the page.

- IRS fact sheet FS-2025-03 (caps, start points, eligibility): https://www.irs.gov/newsroom/one-big-beautiful-bill-act-tax-deductions-for-working-americans-and-seniors
- IRS FS-2026-04, Schedule 1-A: https://www.irs.gov/newsroom/schedule-1-a-additional-deductions-what-to-know-about-the-new-form
- IRS Rev. Proc. 2025-32 (2026 brackets and standard deduction): https://www.irs.gov/pub/irs-drop/rp-25-32.pdf
- Phaseout rates ($100, $200 and $60 per $1,000) from practitioner summaries (U. of Illinois Tax School, Thomson Reuters, Fidelity), flagged as secondary until checked against the 2026 Schedule 1-A instructions.
- 2026 W-2 box 12 codes TP and TT: HR Morning summary of the final 2026 W-2 instructions.

Update cadence: once a year when the IRS publishes the new Schedule 1-A and inflation tables, or when Congress changes the provisions.

Companion workbook: `public/new-deductions-2026_sources.xlsx` (deduction parameters by filing status, 2026 brackets, worked examples with live formulas, sources, methodology). Rebuild with `python3 data/build_xlsx.py` (needs openpyxl).

## Run

```
npm install
npm test          # 11 unit tests (node --test)
npm run dev
npm run build     # runs the data check, then vite build into dist/
```

## Deploy as a subdomain

1. In Vercel, import the repo and set Root Directory to `sites/new-deductions-2026` (vercel.json sets the Vite build).
2. Add the domain `newdeductions.translatingpolicy.com` to that project and point a CNAME at Vercel.
3. Do not deploy until Derek approves the draft PR.

## Limits

Federal income tax only. Not payroll tax (tips and overtime still owe Social Security and Medicare), state tax, credits, itemizing, or self-employment limits. MAGI is treated as AGI. Phaseouts are pro rata per dollar. Not tax advice.
