# Your Grocery Cart

**Proposed subdomain:** groceries.translatingpolicy.com

Eggs cost about a fifth less than a year ago, while beef and fresh vegetables cost about 4 to 5% more. Readers fill in what they buy in a normal week and see their cart at the government's national average prices for October 2026, what the same cart cost about a year ago, last month, and what it may cost in 2027 if USDA's forecast holds.

Starter cart (11 staples): $51.66 a week, about $0.32 more than a year ago for the items USDA covers.

## Data sources

| Figure | Source | Updates |
|---|---|---|
| Average retail prices, U.S. city average, Sep and Oct 2026 | [BLS Average Retail Food and Energy Prices](https://www.bls.gov/regions/mid-atlantic/data/AverageRetailFoodAndEnergyPrices_USandWest_Table.htm) | Monthly with CPI |
| Food group change, Oct 2026 vs Sep 2025; 2026 and 2027 forecasts | [USDA ERS Food Price Outlook, Nov 2026](https://ers.usda.gov/data-products/food-price-outlook/summary-findings) | Monthly (around the 25th) |
| Next CPI release (Dec 10, 2026) | [BLS CPI schedule](https://www.bls.gov/schedule/news_release/cpi.htm) | Yearly schedule |

All figures live in `src/data/prices.json`. The workbook `data/grocery-cart_sources.xlsx` lists every price, group change, formula and source.

## Method and limits

- Year-ago price = October 2026 price / (1 + its food group's change). October 2025 CPI data were never collected, so USDA (and this page) compares with September 2025.
- A single item can move differently from its group. Cereals and bakery, beans and chips have no USDA group figure and are left out of the year-ago comparison.
- National averages. Store, brand and region prices differ.
- Nothing typed leaves the browser.

## Run

```bash
npm install
npm test        # 8 tests
npm run dev
npm run build   # checks the data file, then builds to dist/
python3 data/build_xlsx.py   # rebuilds the workbook (needs openpyxl)
```

## Update after each CPI release

Copy the new month's prices into `oct2026` (rename the field and `priceMonth`), move the old ones to `sep2026`, take the newest group changes from the USDA Food Price Outlook, set `nextRelease`, then run `npm test` and `python3 data/build_xlsx.py`. Test figures for the starter cart will need updating.

## Deploy as a subdomain

Create a Vercel project with root directory `sites/grocery-cart` (framework Vite, build `npm run build`, output `dist`, per `vercel.json`), then add the domain groceries.translatingpolicy.com. Not deployed; needs Derek's okay.
