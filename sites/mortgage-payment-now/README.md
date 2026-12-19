# Your Mortgage Payment Now

Same house, a year later. The average 30 year mortgage rate is 7.23% (Freddie Mac, week of Dec 10, 2026), a full point above the 6.22% of a year ago. On a $320,000 loan that is $2,179 a month instead of $1,964: about $215 more a month, $2,575 a year, and about $31,500 less house for the same payment.

Readers type a home price, down payment and term (30 or 15 year) to see:

- monthly principal and interest at this week's rate vs a year ago
- the yearly difference and the full term interest
- how big a loan last year's payment buys now
- whether the loan fits the 2027 conforming loan limit ($855,400 baseline, $1,283,100 high cost ceiling)

Proposed subdomain: `mortgage.translatingpolicy.com`.

## Data sources

| Figure | Source | Cadence |
|---|---|---|
| 30 and 15 year fixed rates: this week, last week, a year ago | [Freddie Mac PMMS](https://www.freddiemac.com/pmms) | Weekly, Thursdays noon ET |
| Fed target range after Dec 9, 2026 (4.00 to 4.25%) | [FOMC statement](https://www.federalreserve.gov/newsevents/pressreleases/monetary20261209a.htm) | 8 meetings a year |
| 2027 conforming loan limits | FHFA announcement, as reported by [HousingWire](https://www.housingwire.com/articles/fhfa-raises-2027-conforming-loan-limit-855400/) and [NAHB](https://www.nahb.org/blog/2026/11/conforming-loan-limits); county list at [FHFA](https://www.fhfa.gov/document/d/cll/fullcountyloanlimitlist2027_hera-based_final_flat.xlsx) | Yearly, late November |

The FHFA and Freddie Mac files could not be downloaded in the build session, so the loan limits come from trade press reports and are flagged `verifiedAgainstFhfa: false` in `src/data/rates.json`. Check them against FHFA's own release before publishing. Rates were read from the Freddie Mac PMMS page.

`data/mortgage-payment-now_sources.xlsx` holds every figure with its source, worked examples with live formulas, and the methodology. Rebuild it with `python3 data/build_xlsx.py`.

## Run

```
npm ci
npm test        # 8 unit tests on the payment math and data
npm run dev
npm run build   # runs scripts/check-data.mjs first
```

## Update each week

Edit `src/data/rates.json` after each Thursday survey (`pmms.weekOf`, `thirty`, `fifteen`, `checked`), then `npm test && npm run build`.

## Deploy as a subdomain

Create a Vercel project with root directory `sites/mortgage-payment-now` (framework Vite, `vercel.json` included), then add `mortgage.translatingpolicy.com` as its domain. Not deployed; nothing here changes DNS.

## Out of scope for v1

Taxes, insurance, HOA and mortgage insurance; county loan limits; rate by credit score; ARMs, FHA and VA loans; a weekly rate history chart (Freddie Mac history file and FRED were unreachable in the build session).
