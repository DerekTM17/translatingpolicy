# Trump Accounts at 18

Over 60 million children now have a Trump Account, opened by Treasury on Oct 1, 2026. Babies born 2025 through 2028 get a one-time $1,000 seed, but only after a parent or guardian claims the account. This page shows what an account could be worth on January 1 of the year the child turns 18, from the seed, the Dell $250 pledge where it applies, family deposits and employer deposits, under three illustrative yearly returns (4%, 6%, 8%).

Proposed subdomain: `kidsaccount.translatingpolicy.com` (avoids looking like the official trumpaccounts.gov).

## Data sources
| Fact | Source |
|---|---|
| $5,000 yearly limit (indexed after 2027), $2,500 employer limit counting toward it, July 4, 2026 start, investments, withdrawals | [IRS IR-2025-117 / Notice 2025-68](https://irs.gov/newsroom/treasury-irs-issue-guidance-on-trump-accounts-established-under-the-working-families-tax-cuts-notice-announces-upcoming-regulations) |
| Over 60 million auto-enrolled; account must be claimed in the app to get the $1,000 | [Treasury, Oct 1, 2026](https://content.govdelivery.com/accounts/USTREAS/bulletins/42d6684) |
| $1,000 eligibility: born 2025 to 2028, U.S. citizen, valid SSN | [IRS IR-2026-42](https://www.irs.gov/newsroom/4-million-children-have-been-signed-up-for-trump-accounts-with-1-million-claiming-the-1000-pilot-program-contribution) |
| At 18 traditional IRA rules generally apply | [SEC Investor.gov](https://www.investor.gov/index.php/introduction-investing/investing-basics/investment-accounts/tax-advantaged-accounts/trump-accounts) |
| Dell $6.25B pledge, $250 for kids 10 and under without the seed, ZIP median income under $150,000 (secondary) | [Journal of Accountancy](https://www.journalofaccountancy.com/news/2025/dec/irs-outlines-details-for-trump-accounts/) |

Rules live in `src/data/rules.json`; sources in `src/data/sources.json`. The companion workbook `public/trump-accounts-at-18_sources.xlsx` (rules, sources, methodology and a formula-driven example) and `data/projection_examples.csv` are built by `python3 data/build_xlsx.py`.

Update cadence: when IRS or Treasury issues new guidance, and each January for the indexed limit (first change after 2027).

## Method
Monthly compounding at the chosen yearly rate, one-time deposits in July 2026, family plus employer deposits capped at $5,000 a year (held flat), balance shown on Jan 1 of the payout year. No fees, no inflation adjustment. Returns are assumptions, not forecasts.

## Run
```
npm install
npm test          # 9 unit tests (node --test)
npm run dev
npm run build     # data check + Vite build to dist/
```
`npm run dev` inside the repo may need the root `npm install` first, because Vite reads the repo's root tsconfig (Astro).

## Deploy as a subdomain
Vercel: new project, root directory `sites/trump-accounts-at-18`, framework Vite (see `vercel.json`), then add the domain `kidsaccount.translatingpolicy.com`. Do not deploy without Derek's okay.

Not financial advice.
