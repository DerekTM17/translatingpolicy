// Pure math for the Fed Rate Check. All rates are annual percentages (22.36 means 22.36%).

/** Simple monthly interest on a revolving balance at an annual rate (balance x rate / 12). */
export function monthlyInterest(balance, annualPct) {
  const b = Math.max(0, Number(balance) || 0);
  const r = Math.max(0, Number(annualPct) || 0);
  return (b * r) / 100 / 12;
}

/**
 * Variable-rate debt tied to prime (most credit cards and HELOCs) moves one for one
 * with the Fed's target range, because banks set prime at the top of the range plus 3 points.
 * Returns the extra interest per month and per year for a change in points.
 */
export function debtChange(balance, changePts) {
  const perMonth = monthlyInterest(balance, changePts);
  return { perMonth, perYear: perMonth * 12 };
}

/**
 * Savings: banks pass only part of a Fed move to savers. passThrough is 0 to 1 and set by the reader.
 * Returns extra interest earned per year (positive is good for the saver).
 */
export function savingsChange(balance, changePts, passThrough) {
  const p = Math.min(1, Math.max(0, Number(passThrough) || 0));
  return monthlyInterest(balance, changePts * p) * 12;
}

/** Net yearly effect for a household: savings gain minus debt cost. Negative means you pay more. */
export function netYearly({ card = 0, heloc = 0, savings = 0, passThrough = 0 }, changePts) {
  const debt = debtChange(card, changePts).perYear + debtChange(heloc, changePts).perYear;
  const save = savingsChange(savings, changePts, passThrough);
  return { debt, save, net: save - debt };
}

/** Prime after a move: top of the new range plus 3 points. */
export function primeAfter(upper, changePts) {
  return round2(upper + changePts + 3);
}

export function round2(x) { return Math.round(x * 100) / 100; }

export function usd(x, digits = 0) {
  const v = Number.isFinite(x) ? x : 0;
  return v.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: digits, maximumFractionDigits: digits });
}

/** Days from one YYYY-MM-DD to another, by calendar date. */
export function daysBetween(fromISO, toISO) {
  const a = Date.UTC(...fromISO.split('-').map((n, i) => (i === 1 ? n - 1 : +n)));
  const b = Date.UTC(...toISO.split('-').map((n, i) => (i === 1 ? n - 1 : +n)));
  return Math.round((b - a) / 86400000);
}

/** Today's calendar date in New York, as YYYY-MM-DD. */
export function todayInEastern(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}
