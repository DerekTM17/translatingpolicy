# Minimum Wage 2027

**Hook:** 16 states raise the minimum wage on January 1, 2027. The federal floor stays $7.25, where Congress left it on July 24, 2009. That $7.25 is worth about $11.36 in today's dollars, and it is still the rate that counts in 20 states.

Pick your state and weekly hours to see your new hourly rate, your yearly raise, and how far you sit above a $7.25 job. A sorted bar chart shows every state's January 1 rate against the federal floor and its inflation-adjusted value.

Proposed subdomain: `minimumwage.translatingpolicy.com`

## Data sources

All sources are listed in `src/data/sources.json` and in the companion workbook `public/minimum-wage-2027_sources.xlsx` (formula-backed rates, federal inflation math, sources, methodology).

| Data | Source | Cadence |
|---|---|---|
| 2026 state rates, all states and DC | U.S. Department of Labor, State Minimum Wage Laws (updated Nov 5, 2026) | As states change |
| 2027 rates, verified | CA DIR (Aug 13, 2026), WA L&I (Sept 30, 2026), CT Governor (Aug 5, 2026), VA DOLI (Sept 2, 2026), MI via DOL | Annual |
| 2027 rates, secondary | ADP roundup (Nov 9, 2026) for AZ, CO, ME, MN, MT, NE, NJ, OH, RI, SD, VT. **Verify each against the state agency before publishing.** | One time |
| Inflation | BLS CPI-U (CUUR0000SA0), July 2009 and October 2026 | Monthly |

The page labels each state's 2027 figure as verified, secondary or no change, so readers can see which numbers are confirmed.

## Run

```
npm install
npm test        # unit tests for the wage math and counts
npm run build   # runs the data check, then vite build into dist/
npm run dev
```

Rebuild the workbook after data edits: `python3 data/build_xlsx.py` (needs openpyxl).

## Deploy as a subdomain

Create a Vercel project with root directory `sites/minimum-wage-2027` (vercel.json is included: framework vite, output dist). Add the domain `minimumwage.translatingpolicy.com` in the project's Domains settings and a CNAME to Vercel at the DNS host. Do this only after review.

## Known limits (v1)

- Statewide basic rates only. Local rates (Denver, Seattle, NYC and others), tipped, youth and training wages are out of scope.
- Tiered states use the larger-employer rate.
- Mid-year changes (Oregon and DC on July 1, Alaska's ballot-measure step) are not modeled.
