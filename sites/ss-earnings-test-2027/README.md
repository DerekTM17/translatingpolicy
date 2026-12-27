# Working While on Social Security 2027

Proposed subdomain: `workingretiree.translatingpolicy.com`

Took Social Security before full retirement age and still working? In 2027 Social Security holds back $1 of your benefit for every $2 you earn over $25,560 (up from $24,480). Earn $40,000 and that is $7,220 held back, about five $1,500 checks. People born in 1960 reach full retirement age (67) in 2027, the last step of the 1983 change; for them the test is $1 for every $3 over $67,920, counting only earnings before their birthday month.

The page also shows the 2027 Social Security wage cap ($192,300, up from $184,500: up to $483.60 more tax for employees) and the SSDI work limit for context.

## Data sources

All figures are in `src/data/limits.json` and documented in `data/sources.csv`.

- SSA, 2027 Social Security Changes fact sheet: https://www.ssa.gov/news/en/cola/factsheets/2027.html
- SSA, Exempt amounts under the earnings test (rules): https://www.ssa.gov/oact/cola/rtea.html
- SSA, full retirement age by birth year: https://www.ssa.gov/benefits/retirement/planner/agereduction.html

Update cadence: once a year, when SSA announces the COLA in October.

## Method and limits

- Under FRA all year: held = max(0, earnings minus 25,560) / 2.
- Year reaching FRA: held = max(0, earnings before the FRA month minus 67,920) / 3.
- SSA withholds whole checks from January until the amount is covered; any excess is repaid the next year.
- Not modeled in v1: the monthly rule for the first year of retirement, spousal and survivor benefits on the same record, SSDI rules, and birthdays on the 1st of a month (SSA treats those as born the prior month).

## Run

```
npm install
npm test
npm run dev
npm run build
```

## Deploy as a subdomain

Create a new Vercel project with root directory `sites/ss-earnings-test-2027` (vercel.json sets the Vite build), then add the domain `workingretiree.translatingpolicy.com` in that project. Do not deploy without Derek's okay.
