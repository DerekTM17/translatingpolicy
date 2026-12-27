# Your New Student Loan Payment (SAVE is over)

Proposed subdomain: **studentloanpayment.translatingpolicy.com**

About 7.5 million borrowers were enrolled in SAVE (U.S. Department of Education). The 2025 reconciliation law (Pub. L. 119-21) ends SAVE, creates the Repayment Assistance Plan (RAP) and the Tiered Standard Plan from July 1, 2026, and servicers have been moving SAVE borrowers since July, with the first deadlines passing in late October 2026. Borrowers who miss their deadline are placed in a fixed Standard or Tiered Standard plan.

This page takes a reader's AGI, household size, dependents, region, balance, rate and borrowing date and estimates the monthly payment under each plan they can use:

- **RAP**: 1% to 10% of total AGI by $10k bracket, minus $50 per dependent, $10 minimum.
- **IBR**: 10% (15% if borrowed before July 2014) of AGI above 150% of poverty, capped at the 10 year standard payment. Legacy borrowers only.
- **Standard (10 years)** for legacy borrowers, **Tiered Standard (10 to 25 years by balance)** for anyone with a loan or consolidation on/after July 1, 2026.

A D3 step chart shows how each plan's payment moves with income, with the reader's income marked.

## Data sources
`data/sources.csv` and the companion workbook `data/student-loan-payment_sources.xlsx` (sources, RAP brackets, 2026 poverty table, tiered terms, method). Rules live in `src/data/rules.json`. As of Nov 27, 2026. Update each January for new poverty guidelines and on any ED rule change. No sample data: all results come from user inputs and the cited rules.

## Run
```
npm install
npm test          # unit tests for the payment math
npm run build     # data check + Vite build into dist/
npm run dev
```
Rebuild the workbook: `python3 data/build_xlsx.py` (needs openpyxl).

## Deploy as a subdomain (not done; needs Derek's go-ahead)
1. New Vercel project from this repo with Root Directory `sites/student-loan-payment` (vercel.json included; framework Vite, output `dist`).
2. Add domain `studentloanpayment.translatingpolicy.com` in Vercel, then a CNAME at GoDaddy pointing to Vercel.
3. To list it on the hub: add an entry to `src/data/projects.json` plus an accent in `src/lib/projects.ts` and styles.

## Out of scope for v1
Parent PLUS and FFEL rules, married filing separately vs jointly, RAP principal match and interest waiver effect on balance over time, total lifetime cost, PSLF counts, PAYE and ICR (closing July 2028), servicer-specific deadlines.

## Open questions
- Confirm RAP bracket edges and rounding against the statute text (20 U.S.C. 1098e as amended) and ED's final regulations; v1 uses the NCLC and ED RISE summaries.
- Confirm whether RAP uses the AGI bracket edges inclusively at exactly $20,000, $30,000 and so on.
- Add a lifetime cost view (total paid, forgiveness date) in v2?
- Subdomain name: studentloanpayment vs savepayment.
