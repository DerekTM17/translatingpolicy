// Pure functions: VA combined rating (38 CFR 4.25 "whole person" math) and monthly pay from VA's rate tables.

const round2 = (n) => Math.round(n * 100) / 100;

// Combine ratings: start at 100% efficiency, apply each rating (largest first) to what is left,
// round each step to a whole number as the 4.25 table does, then round to the nearest 10 (5 rounds up).
export function combinedRating(ratings) {
  const list = ratings.map(Number).filter((r) => r > 0 && r <= 100).sort((a, b) => b - a);
  if (list.length === 0) return { exact: 0, rounded: 0 };
  let remaining = 100;
  for (const r of list) remaining = Math.round(remaining * (1 - r / 100));
  const exact = 100 - remaining;
  const rounded = Math.min(100, Math.floor((exact + 5) / 10) * 10);
  return { exact, rounded };
}

// Monthly basic rate for a rating and household.
// kids: children under 18; school: children 18 to 23 in a qualifying school program.
// VA's "with 1 child" rate covers one child; the rest add per-child amounts.
// When the only children are in school, the first school child is counted in the base and the rest add the school amount (v1 approximation, flagged on the page).
export function monthlyPay(rates, year, { rating, spouse = false, kids = 0, school = 0, spouseAA = false }) {
  const y = rates.years[year];
  const r = Number(rating);
  if (!y || !r) return 0;
  if (r < 30) return y.low[String(r)] ?? 0;
  const b = y.base[String(r)];
  if (!b) return 0;
  const children = kids + school;
  let pay;
  if (children === 0) pay = spouse ? b.spouse : b.alone;
  else pay = spouse ? b.spouseChild : b.child;
  if (children > 0) {
    const extraKids = kids > 0 ? kids - 1 : 0;
    const extraSchool = kids > 0 ? school : school - 1;
    pay += extraKids * b.addChild + extraSchool * b.addSchool;
  }
  if (spouse && spouseAA) pay += b.spouseAA;
  return round2(pay);
}

export function compare(rates, household) {
  const now = monthlyPay(rates, '2027', household);
  const before = monthlyPay(rates, '2026', household);
  const monthly = round2(now - before);
  return { now, before, monthly, yearly: round2(monthly * 12), pct: before ? round2((monthly / before) * 100) : 0 };
}

export const RATINGS = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

export function usd(n, cents = true) {
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 });
}
