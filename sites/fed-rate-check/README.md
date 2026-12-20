# Fed Rate Check

The Federal Reserve announces its decision at 2:00 p.m. ET on December 9, 2026. This page turns a hold, a 1/4 point hike or a 1/2 point hike into dollars: type the credit card balance you carry, any home equity line (HELOC) balance and your high yield savings, and see the extra interest per month and per year.

Proposed subdomain: `fedrate.translatingpolicy.com`

## Data sources (all public, all Federal Reserve)

| Figure | Value | Source | Updates |
|---|---|---|---|
| Fed target range | 3.75% to 4.00% (raised Sept 16, held Oct 28, 2026) | [Sept 16 statement](https://www.federalreserve.gov/newsevents/pressreleases/monetary20260916a.htm), [Oct 28 statement](https://www.federalreserve.gov/newsevents/pressreleases/monetary20261028a.htm) | 8 meetings a year |
| Meeting date | Dec 8-9, 2026 | [FOMC calendar](https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm) | yearly |
| Signal for December | "Almost all participants" saw further increases as likely appropriate | [Oct 27-28 minutes](https://www.federalreserve.gov/monetarypolicy/fomcminutes20261028.htm) | 3 weeks after each meeting |
| Prime rate | 7.00% (Dec 3, 2026) | [H.15](https://www.federalreserve.gov/releases/h15/) | daily |
| Effective fed funds | 3.89% (Dec 3, 2026) | [H.15](https://www.federalreserve.gov/releases/h15/) | daily |
| Avg card APR, accounts assessed interest | 22.36% (Q3 2026, preliminary) | [G.19, Nov 6, 2026](https://www.federalreserve.gov/releases/g19/current/default.htm) | quarterly |

All figures live in `src/data/rates.json`. `data/fed-rate-check_sources.xlsx` holds the raw figures, sources and methodology. Rebuild it with `python3 data/build_xlsx.py`.

## Method

Banks set prime at the top of the Fed range plus 3 points. Most credit cards and HELOCs charge prime plus a fixed margin, so a Fed move passes one for one to the APR. Extra monthly interest = balance x change / 12. Savings pass-through is a reader-set assumption (0 to 100%). Fixed rate loans (mortgages, car loans, federal student loans already taken out) do not change and are out of scope.

## Run

```
npm install
npm test        # node --test, math and data checks
npm run dev
npm run build   # runs scripts/check-data.mjs, then vite build to dist/
```

## Deploy as a subdomain

Create a Vercel project with root directory `sites/fed-rate-check` (vercel.json sets the Vite build, output `dist`), then add `fedrate.translatingpolicy.com` as its domain. Nothing here is deployed.

## After Dec 9

Update `fedFunds`, `prime` and the meeting block in `src/data/rates.json`, then reframe the hero from "decides" to "decided".
