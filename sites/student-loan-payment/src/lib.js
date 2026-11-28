// Pure math for the student loan payment estimator. All rules come from src/data/rules.json.

export function povertyLine(rules, region, householdSize) {
  const p = rules.poverty2026[region];
  if (!p) throw new Error(`unknown region ${region}`);
  const n = Math.max(1, Math.floor(householdSize));
  return p.first + p.each * (n - 1);
}

export function rapPct(rules, agi) {
  const r = rules.rap;
  if (agi <= r.zeroPctAtOrBelow) return 0;
  for (const b of r.brackets) if (b.upTo == null || agi <= b.upTo) return b.pct;
  return r.brackets[r.brackets.length - 1].pct;
}

// RAP: a flat percentage of the WHOLE AGI (not marginal), minus $50 per dependent per month, floor $10.
export function rapMonthly(rules, agi, dependents) {
  const r = rules.rap;
  const base = (Math.max(0, agi) * rapPct(rules, agi)) / 12;
  const after = base - r.perDependentMonthly * Math.max(0, Math.floor(dependents));
  return Math.max(r.minMonthly, after);
}

export function amortized(balance, annualRate, years) {
  if (balance <= 0) return 0;
  const n = years * 12;
  const i = annualRate / 12;
  if (i === 0) return balance / n;
  return (balance * i) / (1 - Math.pow(1 + i, -n));
}

export function tieredYears(rules, balance) {
  for (const t of rules.tieredStandard.terms) if (t.under == null || balance < t.under) return t.years;
  return 25;
}

export function ibrMonthly(rules, agi, householdSize, region, cohort, balance, annualRate) {
  const r = rules.ibr;
  const pct = cohort === 'pre2014' ? r.pctPre2014 : r.pct2014;
  const disc = Math.max(0, agi - r.povertyMultiple * povertyLine(rules, region, householdSize));
  const raw = (disc * pct) / 12;
  const cap = amortized(balance, annualRate, 10);
  return Math.min(raw, cap);
}

// cohort: 'pre2014' | 'legacy' (first loan July 2014 to June 2026) | 'new' (any loan or consolidation on/after July 1, 2026)
export function comparePlans(rules, input) {
  const { agi, householdSize, dependents, region, balance, rate, cohort } = input;
  const plans = [];
  plans.push({ id: 'rap', name: 'Repayment Assistance Plan (RAP)', monthly: rapMonthly(rules, agi, dependents),
    note: `Income driven. Forgiveness after ${rules.rap.forgivenessYears} years. Unpaid interest is waived.` });
  if (cohort !== 'new') {
    const pre = cohort === 'pre2014';
    plans.push({ id: 'ibr', name: 'Income-Based Repayment (IBR)', monthly: ibrMonthly(rules, agi, householdSize, region, cohort, balance, rate),
      note: `${pre ? '15%' : '10%'} of income above 150% of poverty, capped at the 10 year standard payment. Forgiveness after ${pre ? rules.ibr.forgivenessPre2014 : rules.ibr.forgiveness2014} years.` });
    plans.push({ id: 'standard', name: 'Standard (10 years)', monthly: amortized(balance, rate, 10),
      note: 'Fixed payment. One of the two plans you can be placed in if you miss your deadline.' });
  } else {
    const y = tieredYears(rules, balance);
    plans.push({ id: 'tiered', name: `Tiered Standard (${y} years)`, monthly: amortized(balance, rate, y),
      note: 'Fixed payment. The default for loans made on or after July 1, 2026.' });
  }
  const lowest = plans.reduce((a, b) => (b.monthly < a.monthly ? b : a));
  return { plans, lowest: lowest.id };
}

export function usd(n, digits = 0) {
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: digits, maximumFractionDigits: digits });
}
