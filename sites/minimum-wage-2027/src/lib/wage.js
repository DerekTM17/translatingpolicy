// Pure helpers for the Minimum Wage 2027 page. No DOM, so they run under node:test.
export const WEEKS = 52;

/** The rate a covered worker actually gets: the higher of the state rate and the federal $7.25. */
export function effective(stateRate, federal = 7.25) {
  if (stateRate == null) return federal;
  return Math.max(stateRate, federal);
}

export function round2(n) {
  return Math.round(n * 100) / 100;
}

/** Yearly pay at a given hourly rate and weekly hours, assuming 52 paid weeks. */
export function annual(rate, hours) {
  return round2(rate * hours * WEEKS);
}

/** Everything the calculator shows for one state and one weekly-hours figure. */
export function compare(state, hours, federal = 7.25) {
  const r26 = effective(state.state2026, federal);
  const r27 = effective(state.state2027, federal);
  return {
    r26,
    r27,
    hourlyRaise: round2(r27 - r26),
    pct: r26 ? round2(((r27 - r26) / r26) * 100) : 0,
    annual26: annual(r26, hours),
    annual27: annual(r27, hours),
    annualRaise: round2(annual(r27, hours) - annual(r26, hours)),
    overFederalYear: round2(annual(r27, hours) - annual(federal, hours)),
  };
}

/** $7.25 restated in today's dollars using CPI-U. */
export function federalInTodaysDollars(fed) {
  return round2((fed.rate * fed.cpiLatest) / fed.cpiJul2009);
}

/** Share of buying power the federal minimum has lost since it was last raised. */
export function federalLostPct(fed) {
  return round2((1 - fed.cpiJul2009 / fed.cpiLatest) * 100);
}

export function counts(states, federal = 7.25) {
  const atFederal = states.filter((s) => effective(s.state2027, federal) === federal).length;
  const rising = states.filter((s) => s.state2027 !== s.state2026).length;
  return { atFederal, rising, total: states.length };
}

export const usd = (n, d = 0) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: d, maximumFractionDigits: d });
