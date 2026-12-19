// Pure math for Your Mortgage Payment Now. Rates are annual percentages (7.23 means 7.23%).

/** Monthly principal and interest on a fixed rate, fully amortizing loan. */
export function monthlyPI(loan, annualPct, years) {
  const L = Math.max(0, Number(loan) || 0);
  const n = Math.round((Number(years) || 0) * 12);
  if (L === 0 || n <= 0) return 0;
  const i = (Math.max(0, Number(annualPct) || 0)) / 1200;
  if (i === 0) return L / n;
  return (L * i) / (1 - Math.pow(1 + i, -n));
}

/** Loan amount a given monthly principal and interest payment supports at a rate and term. */
export function loanForPayment(payment, annualPct, years) {
  const P = Math.max(0, Number(payment) || 0);
  const n = Math.round((Number(years) || 0) * 12);
  if (P === 0 || n <= 0) return 0;
  const i = (Math.max(0, Number(annualPct) || 0)) / 1200;
  if (i === 0) return P * n;
  return (P * (1 - Math.pow(1 + i, -n))) / i;
}

/** Total interest paid over the full term. */
export function totalInterest(loan, annualPct, years) {
  return monthlyPI(loan, annualPct, years) * Math.round(years * 12) - Math.max(0, Number(loan) || 0);
}

/** Loan amount from price and down payment percent (0 to 100). */
export function loanAmount(price, downPct) {
  const p = Math.max(0, Number(price) || 0);
  const d = Math.min(100, Math.max(0, Number(downPct) || 0));
  return p * (1 - d / 100);
}

/** Compare the same loan at this week's rate and a year ago. */
export function compare(loan, rateNow, rateThen, years) {
  const now = monthlyPI(loan, rateNow, years);
  const then = monthlyPI(loan, rateThen, years);
  const sameBudgetLoan = loanForPayment(then, rateNow, years);
  return {
    now, then,
    perMonth: now - then,
    perYear: (now - then) * 12,
    overTerm: (now - then) * Math.round(years * 12),
    sameBudgetLoan,
    buyingPowerLost: Math.max(0, loan - sameBudgetLoan),
  };
}

/**
 * Where a loan sits against the 2027 national conforming limits for a one unit home.
 * 'conforming' at or under the baseline; 'high-cost' between baseline and ceiling (conforming only in
 * high cost counties up to their county limit); 'jumbo' over the ceiling everywhere in the lower 48.
 */
export function limitStatus(loan, baseline, ceiling) {
  if (loan <= baseline) return 'conforming';
  if (loan <= ceiling) return 'high-cost';
  return 'jumbo';
}

export function round2(x) { return Math.round(x * 100) / 100; }

export function usd(x, digits = 0) {
  const v = Number.isFinite(x) ? x : 0;
  return v.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: digits, maximumFractionDigits: digits });
}
