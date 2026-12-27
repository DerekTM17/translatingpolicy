// Pure helpers for the jobs-by-industry page. All job counts are in thousands (BLS units).
export const MONTHS = ['2025-11', '2026-09', '2026-10', '2026-11'];
export const HOURS_PER_YEAR = 2080; // 40 hours x 52 weeks

export function round1(x) {
  return Math.round(x * 10) / 10;
}

export function jobChanges(ind) {
  const j = ind.jobs;
  const yearK = j['2026-11'] - j['2025-11'];
  return {
    monthK: round1(j['2026-11'] - j['2026-10']),
    twoMonthK: round1(j['2026-11'] - j['2026-09']),
    yearK: round1(yearK),
    yearPct: round1((yearK / j['2025-11']) * 100),
  };
}

export function wageChange(wage, cpi12mo) {
  if (!wage) return null;
  const now = wage.hourly['2026-11'];
  const then = wage.hourly['2025-11'];
  const pct = round1(((now - then) / then) * 100);
  const yearlyRaise = Math.round((now - then) * HOURS_PER_YEAR);
  // The raise a full-time worker would have needed just to match prices.
  const keepUp = Math.round(then * (cpi12mo / 100) * HOURS_PER_YEAR);
  return { now, then, pct, yearlyRaise, keepUp, gap: yearlyRaise - keepUp, beatsPrices: pct >= cpi12mo };
}

export function fmtJobs(k) {
  const n = Math.round(k * 1000);
  const sign = n > 0 ? '+' : n < 0 ? '-' : '';
  return `${sign}${Math.abs(n).toLocaleString('en-US')}`;
}

export function fmtMoney(n, { sign = false } = {}) {
  const s = sign ? (n > 0 ? '+' : n < 0 ? '-' : '') : n < 0 ? '-' : '';
  return `${s}$${Math.abs(n).toLocaleString('en-US')}`;
}

export function rankByMonth(industries) {
  return industries
    .filter((i) => i.id !== 'total' && i.id !== 'leisure')
    .map((i) => ({ id: i.id, name: i.name, ...jobChanges(i) }))
    .sort((a, b) => b.monthK - a.monthK);
}
