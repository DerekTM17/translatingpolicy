// The four Schedule 1-A deductions for tax year 2026 and what they save in federal income tax.
// Pure functions, no DOM.

const round2 = (n) => Math.round(n * 100) / 100;

export function taxOnTaxable(data, status, taxable) {
  const t = data.tax2026;
  const tops = t.upperBounds[status];
  let tax = 0, from = 0;
  for (let i = 0; i < t.rates.length; i++) {
    const to = i < tops.length ? tops[i] : Infinity;
    if (taxable <= from) break;
    tax += (Math.min(taxable, to) - from) * t.rates[i];
    from = to;
  }
  return round2(tax);
}

export function marginalRate(data, status, taxable) {
  if (taxable <= 0) return 0;
  const tops = data.tax2026.upperBounds[status];
  const i = tops.findIndex((u) => taxable <= u);
  return data.tax2026.rates[i === -1 ? tops.length : i];
}

export function standardDeduction(data, status, over65 = 0) {
  const t = data.tax2026;
  const married = status === 'mfj' || status === 'mfs';
  const extra = married ? t.agedExtra.married : t.agedExtra.unmarried;
  const maxPeople = status === 'mfj' ? 2 : 1;
  return t.standardDeduction[status] + extra * Math.min(Math.max(0, over65), maxPeople);
}

// Amount removed by a phaseout: cutPer1000 dollars for each $1,000 of MAGI over the start, pro rata.
export function phaseCut(magi, start, cutPer1000) {
  return Math.max(0, magi - start) * (cutPer1000 / 1000);
}

// Overtime the deduction can use: the premium half of time and a half.
// mode 'total' = total overtime pay at 1.5x (premium is one third); 'premium' = premium already split out (W-2 box 12 code TT).
export function qualifiedOvertime(amount, mode = 'total') {
  const a = Math.max(0, Number(amount) || 0);
  return mode === 'premium' ? a : a / 3;
}

function capped(d, status, amount, magi) {
  const cap = d.cap[status];
  if (!cap) return { amount: 0, eligible: false, reason: 'Married couples must file jointly to claim this.' };
  const base = Math.min(Math.max(0, amount), cap);
  const cut = phaseCut(magi, d.phaseStart[status], d.cutPer1000);
  return { amount: round2(Math.max(0, base - cut)), eligible: true, base, cut: round2(Math.min(base, cut)), cap };
}

export function deductionsFor(data, inp) {
  const { status } = inp;
  const magi = Math.max(0, Number(inp.income) || 0);
  const D = data.deductions;
  const tips = capped(D.tips, status, Number(inp.tips) || 0, magi);
  const overtime = capped(D.overtime, status, qualifiedOvertime(inp.overtime, inp.overtimeMode), magi);
  const carOk = inp.carNew && inp.carUSA && inp.carAfter2024 && inp.carPersonal;
  const carLoan = carOk
    ? capped(D.carLoan, status, Number(inp.carInterest) || 0, magi)
    : { amount: 0, eligible: false, reason: 'The car has to be new, assembled in the U.S., for personal use, with the loan taken out after 2024.' };
  const s = D.senior;
  const people = Math.min(Math.max(0, Number(inp.over65) || 0), s.maxPeople[status]);
  let senior;
  if (!s.maxPeople[status]) senior = { amount: 0, eligible: false, reason: 'Married couples must file jointly to claim this.' };
  else {
    const base = s.perPerson * people;
    const cut = phaseCut(magi, s.phaseStart[status], s.cutPer1000);
    senior = { amount: round2(Math.max(0, base - cut)), eligible: people > 0, base, cut: round2(Math.min(base, cut)), cap: s.perPerson * s.maxPeople[status] };
  }
  return { magi, tips, overtime, carLoan, senior };
}

export function estimate(data, inp) {
  const d = deductionsFor(data, inp);
  const sd = standardDeduction(data, inp.status, inp.over65);
  const taxableBefore = Math.max(0, d.magi - sd);
  const total = round2(d.tips.amount + d.overtime.amount + d.carLoan.amount + d.senior.amount);
  const taxableAfter = Math.max(0, taxableBefore - total);
  const before = taxOnTaxable(data, inp.status, taxableBefore);
  const after = taxOnTaxable(data, inp.status, taxableAfter);
  // Tax saved by each deduction on its own, so readers see which one matters for them.
  const each = {};
  for (const k of ['tips', 'overtime', 'carLoan', 'senior']) {
    each[k] = round2(before - taxOnTaxable(data, inp.status, Math.max(0, taxableBefore - d[k].amount)));
  }
  return {
    ...d, sd, taxableBefore, taxableAfter, total, before, after,
    saved: round2(before - after), each,
    marginal: marginalRate(data, inp.status, taxableBefore),
  };
}
