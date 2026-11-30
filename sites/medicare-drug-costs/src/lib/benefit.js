// Defined standard Part D benefit math (IRA redesign, 2025 onward):
// you pay 100% up to the deductible, then 25% coinsurance, until your out-of-pocket total hits the cap; then $0.
// Real plans can use flat copays or a lower deductible, so this is the standard benefit, not any one plan.

export function annualOutOfPocket(totalDrugCost, p) {
  const t = Math.max(0, Number(totalDrugCost) || 0);
  const oop = t <= p.deductible ? t : p.deductible + p.coinsurance * (t - p.deductible);
  return Math.min(p.outOfPocketCap, round2(oop));
}

// Total drug cost (plan plus you plus manufacturer) at which your out-of-pocket reaches the cap.
export function capThreshold(p) {
  return p.deductible + (p.outOfPocketCap - p.deductible) / p.coinsurance;
}

// Month by month: cumulative out-of-pocket for a steady monthly drug cost. Returns 12 rows.
export function monthly(monthlyCost, p) {
  const rows = [];
  let prev = 0;
  for (let m = 1; m <= 12; m++) {
    const cum = annualOutOfPocket(monthlyCost * m, p);
    rows.push({ month: m, paid: round2(cum - prev), cumulative: cum });
    prev = cum;
  }
  return rows;
}

// First month (1-12) in which you hit the cap, or null.
export function capMonth(monthlyCost, p) {
  const hit = monthly(monthlyCost, p).find((r) => r.cumulative >= p.outOfPocketCap);
  return hit ? hit.month : null;
}

// Medicare Prescription Payment Plan: spreads what you owe over the months left in the year.
// For a full year with a steady cost the max monthly bill is cap / 12 when you hit the cap.
export function smoothedMonthly(monthlyCost, p) {
  return round2(annualOutOfPocket(monthlyCost * 12, p) / 12);
}

export function compareYears(monthlyCost, years) {
  const a = annualOutOfPocket(monthlyCost * 12, years['2026']);
  const b = annualOutOfPocket(monthlyCost * 12, years['2027']);
  return { y2026: a, y2027: b, change: round2(b - a) };
}

export function discountPct(d) {
  return Math.round((1 - d.negotiated / d.list) * 100);
}

export function round2(x) {
  return Math.round(x * 100) / 100;
}

export function daysUntil(isoDate, now = new Date()) {
  // Count in US Eastern calendar days so the countdown flips at midnight ET.
  const fmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' });
  const today = fmt.format(now);
  const ms = Date.parse(isoDate + 'T00:00:00Z') - Date.parse(today + 'T00:00:00Z');
  return Math.round(ms / 86400000);
}

export const usd = (x, digits = 0) =>
  '$' + Number(x).toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
