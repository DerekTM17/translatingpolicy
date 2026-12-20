# Your VA Disability Check 2027

Proposed subdomain: `vadisability.translatingpolicy.com`

VA disability compensation rose 3.6% on December 1, 2026, matching the Social Security cost of living adjustment. A veteran rated 100% with no dependents now gets $4,080.37 a month, up $141.79 ($1,701.48 a year). The first payment at the new rate is the December payment, which arrives at the start of January. This page turns VA's rate tables into one number for your rating and family, and shows how VA combines several ratings.

## What it shows
- Your monthly payment at the December 1, 2026 rates and at the December 1, 2025 rates, and the difference per month and per year
- Household options: married, children under 18, children 18 to 23 in school, spouse receiving Aid and Attendance
- A D3 bar chart of the monthly raise at every rating for the same household
- A combined rating estimator using the 38 CFR 4.25 whole person method (no bilateral factor)

## Data sources
- VA.gov, current Veterans disability compensation rates, effective Dec 1, 2026: https://www.va.gov/disability/compensation-rates/veteran-rates/
- VA.gov, past rates, effective Dec 1, 2025: https://www.va.gov/disability/compensation-rates/veteran-rates/past-rates-2026/
- Combined rating method: 38 CFR 4.25 (eCFR): https://www.ecfr.gov/current/title-38/chapter-I/part-4/subpart-A/section-4.25
- Update cadence: once a year. VA posts new rates in late fall, effective each December 1, after SSA announces the COLA in October.
- All figures are in `src/data/rates.json` and `data/sources.csv`. `npm run build` runs a data check first.

## Run
```
npm install
npm test
npm run dev
npm run build
```

## Deploy as a subdomain
Create a Vercel project with root directory `sites/va-disability-2027` (framework Vite; `vercel.json` included), then add `vadisability.translatingpolicy.com` as its domain. Not deployed; awaiting review.

## Out of scope for v1
Dependent parents, special monthly compensation (SMC), the bilateral factor, CRSC and CRDP, DIC for survivors, VA pension, offsets for drill pay or severance, state veteran benefits.

## Known approximation
When a veteran rated 30% or more has only children 18 to 23 in school, the page counts the first one in VA's "with 1 child" rate and adds the school amount for the rest. VA's award math for that case may differ slightly; the page says so.
