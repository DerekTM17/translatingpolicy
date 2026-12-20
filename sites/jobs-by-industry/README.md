# Is Your Industry Hiring? (jobs by industry)

Pick your line of work and see, from the November 2026 BLS jobs report, whether it added or cut jobs in November and over the past year, and whether its average pay kept up with prices. Plain-language felt impact first; the survey mechanics are in "How it works".

Planned home: `jobs.translatingpolicy.com` (not deployed).

Status: v1 from the nightly site idea of December 6, 2026. Data checked December 6, 2026.

## What is on the page

- Industry picker (18 rows: BLS supersectors, health care, social assistance, restaurants and hotels, and federal, state and local government).
- Three tiles: November job change, change since November 2025, and average hourly pay change vs prices.
- A felt-impact line: the past year's raise for a full-time worker at the industry's average wage vs the raise needed to keep up with prices.
- A D3 diverging bar chart of November job changes; click a bar to pick that industry.
- How it works and sources.

## Data (all real, entered by hand from BLS)

| Data | Source |
|---|---|
| Jobs by industry, Nov 2025, Sep, Oct (p), Nov (p) 2026, seasonally adjusted, thousands | BLS Table B-1: https://www.bls.gov/news.release/empsit.t17.htm |
| Average hourly earnings by industry, same months | BLS Table B-3: https://www.bls.gov/news.release/empsit.t19.htm |
| Headline: -6,000 jobs, 4.0% unemployment, 28.0% long-term share, Sept and Oct revisions, next release Jan 8, 2027 | BLS release: https://www.bls.gov/news.release/empsit.nr0.htm |
| Prices: CPI-U up 3.4% for the 12 months ending August 2026 | https://www.bls.gov/news.release/archives/cpi_09112026.htm |
| Why no newer 12-month CPI: October 2025 prices were not collected during the 2025 funding lapse | https://www.bls.gov/news.release/archives/cpi_11102026.htm |
| Year-ago unemployment (4.5%) and long-term share (24.4%) | Stateline, Dec 4, 2026 (secondary; in the data file but not shown on the page) |

Known limits:
- BLS publishes no Table B-3 pay row for government, health care alone, social assistance alone, or restaurants and hotels alone. Government shows "Not published"; the others use their parent group's pay and say so on the page.
- 3.4% is the newest 12-month CPI figure this build could verify. Update `prices` in `src/data/jobs.json` after the November CPI release (Dec 10, 2026).
- October and November job counts are preliminary and will be revised.

The full table, method and sources are in `data/jobs-by-industry_sources.xlsx` (rebuild with `python3 data/build_xlsx.py`, needs openpyxl).

## How to run

```bash
cd sites/jobs-by-industry
npm install
npm test         # 8 tests: figures match the BLS release, pay math, ranking
npm run dev
npm run build    # checks the data (no dashes, every source https), then builds to dist/
```

## Monthly update

After each Employment Situation release (first Friday), replace the four months in `src/data/jobs.json` from Tables B-1 and B-3, update `headline` and `release`, and rerun `npm test` (update the expected figures in `tests/lib.node.mjs`). The BLS public API (api.bls.gov) could automate this; the build environment could not reach it, so v1 is hand-entered.

## Deploy as a subdomain

Vercel: new project, root directory `sites/jobs-by-industry`, framework Vite (`vercel.json` included), then add the domain `jobs.translatingpolicy.com`. Not deployed; needs Derek's okay.

Note: this page follows the hub CSS look (tokens copied from `src/styles/tokens.css`) in plain CSS like the other sites in this repo, not Tailwind.
