// Pure helpers for the Winter Heating Bill page. No DOM, no fetch.

export function regionForState(data, st) {
  for (const [region, list] of Object.entries(data.stateRegion)) if (list.includes(st)) return region;
  return null;
}

// Prior winter estimated from EIA's rounded percent change. Approximate by construction.
export function priorFrom(value, pct) {
  if (pct <= -100) throw new Error('pct must be above -100');
  return value / (1 + pct / 100);
}

// Returns the regional figure when EIA reports one, otherwise the U.S. average.
export function billFor(data, region, fuel) {
  const row = data.expenditure[fuel];
  if (!row) throw new Error(`unknown fuel ${fuel}`);
  const scope = region && row[region] ? 'region' : 'us';
  const [value, pct] = scope === 'region' ? row[region] : row.US;
  const prior = priorFrom(value, pct);
  return { value, pct, prior, delta: value - prior, scope };
}

export function monthlyFor(data, fuel) {
  return data.months.map((m, i) => ({ month: m, value: data.usMonthly[fuel][i] }));
}

export function daysUntil(isoDate, now = new Date()) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const target = Date.UTC(y, m - 1, d);
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target - today) / 86400000);
}

export function liheapTotal(p) {
  return p.billions + (p.extraBillions || 0);
}

export const fmtUsd = (n) => '$' + Math.round(n).toLocaleString('en-US');
export const fmtPct = (p) => (p > 0 ? '+' : '') + p + '%';
export const fmtB = (b) => (b === 0 ? '$0' : '$' + b.toFixed(b < 1 ? 2 : b % 1 === 0 ? 1 : 3).replace(/0+$/, '').replace(/\.$/, '') + 'B');
export function fmtDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}
