// Federal income tax for one year and filing status. Pure functions, no DOM.

export function bracketsFor(data, year, status) {
  const y = data.years[year];
  const uppers = y.upperBounds[status];
  return data.rates.map((rate, i) => ({
    rate,
    from: i === 0 ? 0 : uppers[i - 1],
    to: i < uppers.length ? uppers[i] : Infinity,
  }));
}

export function taxOnTaxable(data, year, status, taxable) {
  let tax = 0;
  for (const b of bracketsFor(data, year, status)) {
    if (taxable <= b.from) break;
    tax += (Math.min(taxable, b.to) - b.from) * b.rate;
  }
  return Math.round(tax * 100) / 100;
}

export function marginalRate(data, year, status, taxable) {
  const bs = bracketsFor(data, year, status);
  if (taxable <= 0) return 0;
  return bs.find((b) => taxable <= b.to).rate;
}

export function standardDeduction(data, year, status, over65 = 0) {
  const y = data.years[year];
  const married = status === 'mfj' || status === 'mfs';
  const extra = married ? y.agedBlindExtra.married : y.agedBlindExtra.unmarried;
  const maxPeople = status === 'mfj' ? 2 : 1;
  return y.standardDeduction[status] + extra * Math.min(Math.max(0, over65), maxPeople);
}

export function childCredit(data, year, status, agi, kids) {
  if (!kids) return 0;
  const full = data.years[year].childTaxCredit * kids;
  const over = Math.max(0, agi - data.ctcPhaseout.threshold[status]);
  const cut = Math.ceil(over / 1000) * data.ctcPhaseout.per1000;
  return Math.max(0, full - cut);
}

export function estimate(data, { year, status, income, kids = 0, over65 = 0 }) {
  const agi = Math.max(0, Number(income) || 0);
  const sd = standardDeduction(data, year, status, over65);
  const taxable = Math.max(0, agi - sd);
  const before = taxOnTaxable(data, year, status, taxable);
  const credit = childCredit(data, year, status, agi, kids);
  const after = Math.max(0, before - credit);
  return {
    year, agi, sd, taxable, before, credit, after,
    marginal: marginalRate(data, year, status, taxable),
    effective: agi > 0 ? after / agi : 0,
    creditUnused: Math.max(0, credit - before),
  };
}

export function compare(data, inputs) {
  const a = estimate(data, { ...inputs, year: '2026' });
  const b = estimate(data, { ...inputs, year: '2027' });
  return { y2026: a, y2027: b, change: Math.round((b.after - a.after) * 100) / 100 };
}

// How much a raise would have to be for 2027 tax to equal 2026 tax on the old pay.
export function breakEvenIncome(data, inputs) {
  const target = estimate(data, { ...inputs, year: '2026' }).after;
  if (target <= 0) return null;
  let lo = inputs.income, hi = inputs.income * 2 + 50000;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (estimate(data, { ...inputs, income: mid, year: '2027' }).after < target) lo = mid; else hi = mid;
  }
  return Math.round(hi);
}
