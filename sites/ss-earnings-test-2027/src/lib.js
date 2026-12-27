// Pure math for Working While on Social Security 2027. Figures come from src/data/limits.json (SSA 2027 fact sheet).
// Rules (SSA, rtea.html): under full retirement age (FRA) all year, $1 held back for every $2 earned over the lower limit.
// In the year you reach FRA, $1 for every $3 over the higher limit, counting only earnings before the month you reach FRA.
// Earnings from the month you reach FRA on do not count. At FRA, SSA raises the benefit to credit months held back.

/** Which test applies: 'under' (under FRA all year), 'fraYear' (reach FRA this year), 'none' (already past FRA). */
export function testFor(birthYear, year = 2027) {
  const fraYear = birthYear + 67; // FRA is 67 for anyone born in 1960 or later
  if (birthYear < 1960) return 'none'; // born 1959 or earlier reached FRA by 2026
  if (fraYear < year) return 'none';
  if (fraYear === year) return 'fraYear';
  return 'under';
}

/** Dollars SSA holds back for the year. earnings = wages or net self-employment that count under the test. */
export function withheld(limits, { kind, earnings, year = '2027' }) {
  const e = Math.max(0, Number(earnings) || 0);
  if (kind === 'none') return 0;
  const t = kind === 'fraYear' ? limits.earningsTest.fraYear : limits.earningsTest.underFra;
  const over = Math.max(0, e - t[year]);
  return Math.round((over / t.withholdOnePer) * 100) / 100;
}

/**
 * SSA withholds whole monthly checks from the start of the year until the amount is covered.
 * Returns the number of checks held back (capped by the months you could be paid) and the extra
 * held over the amount owed, which SSA pays back the next year.
 */
export function checksHeld(amount, monthlyBenefit, monthsPayable = 12) {
  const b = Number(monthlyBenefit) || 0;
  if (amount <= 0 || b <= 0) return { checks: 0, overHeld: 0 };
  const checks = Math.min(monthsPayable, Math.ceil(amount / b - 1e-9));
  const overHeld = Math.max(0, Math.round((checks * b - amount) * 100) / 100);
  return { checks, overHeld };
}

/** Earnings at which the whole year's benefit is held back. */
export function earningsThatWipeOut(limits, { kind, monthlyBenefit, monthsPayable = 12, year = '2027' }) {
  if (kind === 'none') return null;
  const t = kind === 'fraYear' ? limits.earningsTest.fraYear : limits.earningsTest.underFra;
  return t[year] + t.withholdOnePer * monthlyBenefit * monthsPayable;
}

/** Same earnings, 2026 vs 2027 limits: how much less is held back because the limit rose. */
export function changeFrom2026(limits, { kind, earnings }) {
  return Math.round((withheld(limits, { kind, earnings, year: '2026' }) - withheld(limits, { kind, earnings, year: '2027' })) * 100) / 100;
}

/** Extra Social Security payroll tax an employee pays in 2027 because the wage cap rose. */
export function extraPayrollTax(limits, wages) {
  const w = Math.max(0, Number(wages) || 0);
  const t = limits.taxMax;
  const taxed = (y) => Math.min(w, t[y]);
  return Math.round((taxed('2027') - taxed('2026')) * t.oasdiEmployeeRate * 100) / 100;
}

export const usd = (n, cents = false) =>
  n == null
    ? 'n/a'
    : n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 });

export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
