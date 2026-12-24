# Your 2027 Savings Limits

Proposed subdomain: `savinglimits.translatingpolicy.com`

The 401(k) limit rises $1,000 to $25,500 on January 1, 2027. Someone who maxed out in 2026 will fall $1,000 short unless they change their paycheck setting: $38.46 more per check at 26 paychecks. This page turns the IRS's new numbers into per-paycheck dollars, and checks Roth IRA and saver's credit eligibility by income.

## What it shows
- Your 2027 workplace limit by age (under 50: $25,500; 50 and older: $34,000; ages 60 to 63: $37,250)
- What your current per-paycheck setting adds up to in 2027 and how much more per check it takes to max out
- Your IRA limit ($7,500, or $8,600 at 50 and older; unchanged)
- Whether you can contribute fully, partly or not at all to a Roth IRA (2027 phase-outs)
- Whether your income is under the 2027 saver's credit ceiling

## Data sources
- IRS IR-2026-136, Notice 2026-66, released Nov 12, 2026: https://irs.gov/newsroom/401k-limit-increases-to-25500-for-2027-ira-limit-remains-7500
- Update cadence: once a year, each November when the IRS publishes the next year's limits.
- All figures are in `src/data/limits.json` and `data/sources.csv`. The 2026 ages 60 to 63 catch-up is not in the release, so it is stored as null and not shown.

## Run
```
npm install
npm test
npm run dev
npm run build
```

## Deploy as a subdomain
Create a Vercel project with root directory `sites/savings-limits-2027` (framework Vite; `vercel.json` included), then add `savinglimits.translatingpolicy.com` as its domain. Not deployed; awaiting review.

## Out of scope for v1
Tax savings estimates, employer match and the total 415(c) limit, the Roth catch-up rule for higher earners, HSA limits.
