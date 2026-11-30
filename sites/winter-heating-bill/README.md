# Winter Heating Bill 2026-27

Pick your state and how you heat. See what the U.S. Energy Information Administration (EIA) expects a typical home to spend on heat from November through March, how that compares with last winter, and where federal heating aid (LIHEAP) stands before the Dec 11, 2026 funding deadline.

Proposed subdomain: `heatingbill.translatingpolicy.com`. Hub look (tokens copied from the repo's `src/styles/tokens.css`), new accent `--c-heat`.

## What it shows

- **Your winter bill:** EIA's Nov to Mar household spending for your fuel in your Census region, the percent change, and the dollar change vs last winter. Heating oil and western propane fall back to the U.S. average because EIA publishes no regional figure.
- **Every fuel in your region:** last winter vs this winter, side by side.
- **When the bills land:** U.S. monthly spending for the chosen fuel.
- **Heating aid:** $3.6B released in October under the stopgap (90% of the annualized amount), and the FY2027 positions: White House request $0, House bill $4.055B, Senate draft $4.07B plus $1B emergency.

## Data sources

All figures and their sources are in `src/data/heating.json`, with a source id on every figure. `data/winter-heating-bill_sources.xlsx` and `data/sources.csv` hold raw data, sources and methodology.

| Source | Kind | Update cadence |
|---|---|---|
| EIA Short-Term Energy Outlook, Winter Fuels Outlook 2026-27 | primary | Monthly STEO (Oct to Mar) |
| EIA press release, Oct 6, 2026 | primary | One time |
| Census regions | primary | Static |
| American Public Power Association LIHEAP reports (Jun 5, Oct 13, Nov 19, 2026) | secondary | As Congress acts |
| Rep. Chris Pappas press release, Apr 8, 2026 | secondary | One time |

Secondary figures should be replaced with primary documents (HHS ACF LIHEAP funding notices, the House and Senate Labor-HHS bill text and reports, the FY2027 budget appendix) before publication.

## Run

```
npm install
npm test        # node:test unit tests for src/lib.js and data
npm run build   # checks data consistency, then builds to dist/
npm run dev
```

Rebuild the workbook after editing the data: `python3 data/build_xlsx.py` (needs openpyxl).

## Deploy as a subdomain

Create a Vercel project with root directory `sites/winter-heating-bill` (framework Vite, `vercel.json` included), then add the domain `heatingbill.translatingpolicy.com` in Vercel and a CNAME at the DNS host. Add an entry to the hub's `src/data/projects.json` and an accent in `src/lib/projects.ts`. None of this is done by this branch.

## Limits

- EIA figures are averages for the household type; a real bill depends on home size, insulation, thermostat and weather.
- Last winter's dollars are back-calculated from EIA's rounded percent change and may be off by a few dollars.
- No state-level fuel mix or LIHEAP state allocations yet (see open questions in the mini-PRD).
