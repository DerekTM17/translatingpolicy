# Your Power Bill (powerbill.translatingpolicy.com, proposed)

The national average home electricity price barely moved in a year (18.17 cents per kWh in September 2026, up 0.7%), but many states did not: Hawaii +22.2%, Idaho +15.1%, Maine +12.2%. Pick your state and your monthly kWh to see what that price means for your bill now versus a year ago, how your state compares with the U.S. average, and an illustration of 2027 if your state rises with EIA's national forecast.

Nightly v1 built Dec 4, 2026. Draft for review; not deployed.

## Data sources
| Data | Source | Cadence |
|---|---|---|
| U.S. residential price and change | EIA Electric Power Monthly end-use update, https://www.eia.gov/electricity/monthly/update/end-use.php | Monthly |
| State residential prices (Sep 2026), one-year change, 15 published year-ago prices | ElectricRates.org Sep 2026 report, https://electricrates.org/states/report/2026-09/ (cites EIA Electric Power Monthly). **Secondary.** | Monthly |
| Primary table to verify against | EIA Table 5.6.A, https://www.eia.gov/electricity/monthly/epm_table_grapher.php?t=epmt_5_6_a | Monthly |
| National 2026 and 2027 forecast | EIA Short-Term Energy Outlook, Oct 6, 2026, https://www.eia.gov/outlooks/steo/report/elec_coal_renew.php | Monthly |
| Permitting bill status | Holland and Knight alert, Dec 2026 | One time |

EIA's site could not be reached from the build session's shell, and Table 5.6.A did not load through the fetch tool, so state rows come from the secondary summary and must be checked line by line before publishing. Full details: `public/power-bill-2026_sources.xlsx` (rebuild with `python3 data/build_xlsx.py`).

## Method
- Monthly cost = kWh x state average residential price / 100. The average price spreads fixed charges and taxes over all kWh, so this is an estimate.
- Year-ago price = published value where available, else price now / (1 + one-year change), rounded to 0.1 cent.
- 2027 line applies the national STEO growth (18.2 to 18.7 cents, about 2.7%) to the state bill. It is an illustration, not a state forecast.

## Run
```
npm install
npm test          # 9 unit tests
npm run build     # data check, then Vite build to dist/
npm run dev
```

## Deploy as a subdomain
Create a Vercel project with root directory `sites/power-bill-2026` (framework Vite, `npm run build`, output `dist`, see `vercel.json`), then add the domain `powerbill.translatingpolicy.com` in that project. Do not deploy until Derek approves.

## Refresh monthly
Update `src/data/prices.json` from EIA Table 5.6.A when the next Electric Power Monthly posts, update `us` and `steo`, run `npm run build` and `python3 data/build_xlsx.py`.
