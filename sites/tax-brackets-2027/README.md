# Your 2027 Tax Check

Same pay, new brackets. The IRS released its tax year 2027 inflation adjustments on Nov. 5, 2026
(Rev. Proc. 2026-35). Every bracket and the standard deduction moved up about 3%. This page lets a
reader type a filing status, income, kids and people 65+ and see:

- federal income tax on the same income in 2026 and 2027, and the difference per year and per month
- how big a raise keeps the 2027 bill equal to 2026 (the "break-even" income)
- a D3 chart of how taxable income fills each bracket in both years

Proposed subdomain: `taxcheck.translatingpolicy.com` (open question in the mini-PRD).

## Data sources

| Source | Used for | Cadence |
|---|---|---|
| [IRS Rev. Proc. 2026-35](https://www.irs.gov/pub/irs-drop/rp-26-35.pdf) | 2027 brackets, standard deductions, 65+ amounts | Yearly, fall |
| [IRS IR-2026-133](https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2027-taxpayers-continue-to-benefit-from-the-working-families-tax-cuts) | 2027 child tax credit | Yearly, fall |
| [IRS Rev. Proc. 2025-32](https://www.irs.gov/pub/irs-drop/rp-25-32.pdf) | 2026 brackets, deductions, child tax credit | Yearly, fall |
| [26 U.S.C. 24](https://www.law.cornell.edu/uscode/text/26/24) | Child tax credit phaseout | When amended |

All numbers live in `src/data/tax.json`. The tests confirm the formula reproduces every bracket base
amount printed in Rev. Proc. 2026-35. The methodology workbook is
`public/tax-brackets-2027_sources.xlsx` (rebuild with `python3 data/build_xlsx.py`, needs openpyxl).

## What it does not cover

State and payroll tax, itemizing, the senior / tips / overtime / car-loan deductions, EITC and other
credits, and the refundable part of the child tax credit. It is an estimate, not tax advice.

## Run

```
npm install
npm test          # 7 unit tests (node --test)
npm run dev
npm run build     # runs scripts/check-data.mjs, then vite build to dist/
```

## Deploy as a subdomain

Create a Vercel project with root directory `sites/tax-brackets-2027` (framework Vite, `vercel.json`
included), then add the domain `taxcheck.translatingpolicy.com` to that project. Do this only after review;
this folder is a draft v1.

## Next year

Copy the 2027 block in `tax.json` to 2028 values from the next IRS revenue procedure (usually October or
November), update `asOf`, run the tests and rebuild the workbook.
