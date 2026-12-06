// Pure helpers for the Power Bill page. No DOM, so they run under node:test.

export const round1 = (n) => Math.round(n * 10) / 10;
export const round2 = (n) => Math.round(n * 100) / 100;

/** September 2025 price in cents: the published one where the source gives it, else derived from the one-year change. */
export function yearAgoPrice(s) {
  if (s.sep2025 != null) return s.sep2025;
  return round1(s.sep2026 / (1 + s.yoyPct / 100));
}

/** Monthly energy cost in dollars for a kWh figure at a price in cents per kWh. */
export function monthlyCost(kwh, cents) {
  return round2((kwh * cents) / 100);
}

/** National forecast growth from 2026 to 2027 (EIA STEO), as a fraction. */
export function steoGrowth(steo) {
  return steo.res2027 / steo.res2026 - 1;
}

/** Everything the calculator shows for one state and one monthly kWh figure. */
export function compare(state, kwh, us, steo) {
  const now = state.sep2026;
  const ago = yearAgoPrice(state);
  const g = steoGrowth(steo);
  const m26 = monthlyCost(kwh, now);
  const m25 = monthlyCost(kwh, ago);
  const mUS = monthlyCost(kwh, us.sep2026);
  const m27 = round2(m26 * (1 + g));
  return {
    now, ago, m26, m25, mUS, m27,
    monthDiff: round2(m26 - m25),
    yearDiff: round2((m26 - m25) * 12),
    vsUSYear: round2((m26 - mUS) * 12),
    next12Extra: round2((m27 - m26) * 12),
  };
}

export function extremes(states) {
  const byPrice = [...states].sort((a, b) => b.sep2026 - a.sep2026);
  const byChange = [...states].sort((a, b) => b.yoyPct - a.yoyPct);
  return {
    high: byPrice[0], low: byPrice[byPrice.length - 1],
    biggestRise: byChange.slice(0, 3), biggestFall: byChange.slice(-3).reverse(),
    rising: states.filter((s) => s.yoyPct > 0).length,
  };
}

export const usd = (n, d = 0) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: d, maximumFractionDigits: d });
export const cents = (n) => `${n.toFixed(1)}¢`;
export const pct = (n) => `${n > 0 ? '+' : ''}${n.toFixed(1)}%`;
