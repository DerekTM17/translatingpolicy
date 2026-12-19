// Trump Account math. Pure functions so the page, tests and workbook agree.
export const START_YEAR = 2026;
export const START_MONTH = 7; // contributions cannot be made before July 4, 2026

export function usd(n, digits = 0) {
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: digits, maximumFractionDigits: digits });
}

/** Who gets what, for a child born in birthYear, judged in START_YEAR. */
export function eligibility(birthYear, rules) {
  const ageNow = START_YEAR - birthYear;
  const hasAccount = ageNow >= 0 && ageNow < 18; // must not turn 18 before the end of the election year
  const seed = birthYear >= rules.seed.bornFrom && birthYear <= rules.seed.bornThrough;
  const dell = hasAccount && !seed && ageNow <= rules.dellPledge.maxAge;
  return { ageNow, hasAccount, seed, dell, payoutYear: birthYear + 18 };
}

/** Family monthly deposit after the shared annual limit, given the employer's yearly amount. */
export function capMonthly(monthly, employerYear, rules) {
  const emp = Math.min(Math.max(0, employerYear), rules.employerLimit.amount);
  const room = Math.max(0, rules.annualLimit.amount - emp);
  return { monthly: Math.min(Math.max(0, monthly), room / 12), employerYear: emp, capped: monthly * 12 + emp > rules.annualLimit.amount };
}

/** Months of saving from July 2026 to Jan 1 of the year the child turns 18. */
export function monthsToPayout(birthYear) {
  return Math.max(0, (birthYear + 18 - START_YEAR) * 12 - (START_MONTH - 1));
}

/**
 * Month-by-month projection. One-time deposits land in the first month.
 * Each month: grow, then add that month's deposit. Returns yearly points (Jan 1 balances) and totals.
 */
export function project({ birthYear, oneTime = 0, monthly = 0, employerYear = 0, rate }) {
  const months = monthsToPayout(birthYear);
  const rm = Math.pow(1 + rate, 1 / 12) - 1;
  const perMonth = monthly + employerYear / 12;
  let bal = 0, put = 0;
  const series = [{ year: START_YEAR + (START_MONTH - 1) / 12, value: 0 }];
  for (let m = 0; m < months; m++) {
    bal *= 1 + rm;
    const dep = perMonth + (m === 0 ? oneTime : 0);
    bal += dep; put += dep;
    const t = START_YEAR + (START_MONTH - 1 + m + 1) / 12;
    if (Number.isInteger(Math.round(t * 1e6) / 1e6) || m === months - 1) series.push({ year: Math.round(t * 1e6) / 1e6, value: bal });
  }
  return { months, value: bal, deposited: put, growth: bal - put, series };
}

export function scenarios(input, rules) {
  return rules.returnScenarios.map((s) => ({ ...s, ...project({ ...input, rate: s.rate }) }));
}
