# Medicare Drug Costs 2027

**Felt impact:** Medicare's yearly cap on what you pay for prescriptions rises from $2,100 to $2,400 on Jan 1, 2027, and the deductible rises from $615 to $700. At the same time, 15 brand drugs (including Ozempic, Wegovy, Trelegy and Xtandi) get negotiated Medicare prices up to 85% below list. Open enrollment to switch plans closes **Dec 7, 2026**.

**What the page does:** type your monthly drug cost (or tap an example) and see what you pay in 2027 versus 2026 under Medicare's standard benefit, which month you hit the cap, a month-by-month running total (D3 step chart), and the monthly bill if you spread it with the Medicare Prescription Payment Plan. A sortable list shows all 15 negotiated drugs, list price versus negotiated price.

Hub look (`src/styles/tokens.css`, copied from the repo root). Page accent: `--c-rx` lime.

## Data sources

| Figure | Source | Cadence |
|---|---|---|
| Open enrollment ends Dec 7; cap $2,100 to $2,400; deductible $615 to $700; $685M out-of-pocket savings | [AP via PBS NewsHour, Oct 15, 2026](https://www.pbs.org/newshour/health/medicare-open-enrollment-starts-now-these-changes-will-arrive-in-2027) | One time |
| 2027 deductible $700 | [CMS Retiree Drug Subsidy 2027 cost threshold](https://rds.cms.hhs.gov/node/1387) (equals the standard deductible) | Annual |
| 2027 out-of-pocket threshold (primary) | [CMS CY 2027 Rate Announcement, Attachment V](https://www.cms.gov/files/document/2027-announcement.pdf) (not fully read by this run; confirm) | Annual (April) |
| Average premiums | [CMS press release, Sep 28, 2026](https://www.cms.gov/newsroom/press-releases/medicare-advantage-medicare-prescription-drug-programs-expected-remain-stable-2027) | Annual (Sept) |
| Base beneficiary premium $41.33 | [CMS July 28, 2026 Parts C and D announcement](https://www.cms.gov/files/document/july-28-2026-parts-c-d-announcement.pdf) | Annual (July) |
| 15 negotiated drug prices | [NORC tabulation of CMS IPAY 2027 prices](https://www.norc.org/content/dam/norc-org/pdf2026/medicarenegotiation_prices-ipay2027-final-508.pdf) | Annual (Nov 30) |

All figures live in `src/data/*.json`. The companion workbook `public/medicare-drug-costs_sources.xlsx` (built by `data/build_xlsx.py` from those same files) has the parameters, drug table, worked examples with live formulas, sources and methodology.

## Run

```
npm ci
npm test         # 9 unit tests for the benefit math, data and countdown
npm run dev
npm run build    # runs scripts/check-data.mjs first
```

Rebuild the workbook after changing data: `python3 data/build_xlsx.py`.

## Deploy as a subdomain

Proposed: `medicaredrugcosts.translatingpolicy.com`. Create a Vercel project with root directory `sites/medicare-drug-costs` (framework Vite; `vercel.json` included), add the domain in Vercel, then a CNAME at GoDaddy. Add the homepage entry in `src/data/projects.json` plus an accent in `src/lib/projects.ts`. Nothing here is deployed; all of that waits for Derek's go-ahead.

## Limits

- This is the standard benefit. Many plans use flat copays or lower deductibles; readers should check Medicare Plan Finder.
- Premiums are not counted toward the cap and are shown only as national averages.
- The $2,400 cap is reported by AP and Kiplinger and matches $2,100 x (700/615) rounded; confirm against the CMS table before publishing.
