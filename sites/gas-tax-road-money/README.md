# Your Gas Tax, Your Road Money

Proposed subdomain: `gastax.translatingpolicy.com`

Every gallon of gas sends 18.4 cents to Washington, a rate unchanged since 1993. This page shows a reader what they pay in federal fuel tax a year, and how much formula highway money their state gets back. It counts down to Dec 11, 2026, when the short highway extension runs out, and notes CBO's projection that the Highway Trust Fund runs dry in 2028.

Felt impact first: "12,000 miles at 25 mpg is about $88 a year in federal gas tax. Virginia gets about $4.0 million a day in formula highway money, about $1.46 billion a year at that pace."

## Data sources

| Figure | Source | Update cadence |
|---|---|---|
| State formula apportionments, Oct 1 to Dec 11, 2026 (51 rows) | [FHWA Notice N 4510.916](https://highways.dot.gov/laws-regulations/directives/notices/n-4510916), Table 1 ([xlsx](https://highways.dot.gov/sites/fhwa.dot.gov/files/Attachment%20to%20N4510.916.xlsx)) | Each extension or new law |
| Federal fuel tax, 18.4 / 24.4 cents, unchanged since 1993 | [FHWA](https://www.fhwa.dot.gov/ipd/value_capture/traditional_transportation_revenue/federal.aspx) | Only if Congress changes it |
| Average state fuel taxes, 33.27 / 35.50 cents (Jan 2026) | [EIA FAQ](https://www.eia.gov/tools/FAQs/faq.php?id=10&t=5) | Twice a year |
| Highway Trust Fund exhausted in 2028 | [CBO, June 16, 2026](https://www.cbo.gov/publication/62409) | CBO baselines |

Table 1 was transcribed from the FHWA notice page (the xlsx host was not reachable from the build session). The 51 rows sum exactly to the published apportioned total of $11,206,606,654; `scripts/check-data.mjs` fails the build if they stop adding up.

Methodology and every figure are in `data/gas-tax-road-money_sources.xlsx` (rebuild with `python3 data/build_xlsx.py`).

## Run

```
npm install
npm test
npm run dev
npm run build
```

## Deploy as a subdomain

Create a Vercel project with root directory `sites/gas-tax-road-money` (framework Vite, `vercel.json` included), then add the domain `gastax.translatingpolicy.com`. Do not deploy without Derek's okay.

## When to update

- Dec 11, 2026 or sooner: if Congress passes another extension, replace the state rows and dates in `src/data/roads.json` from the new FHWA notice.
- If a multi-year bill passes, rebuild the state panel around its first-year apportionments.

## Out of scope (v1)

Transit money, discretionary grants, the 2021 law's advance appropriations that ended Sept 30, a donor/donee comparison of what each state's drivers pay versus get back, per-person figures, territories.
