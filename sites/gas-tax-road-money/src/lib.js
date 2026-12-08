// Pure math for Your Gas Tax, Your Road Money. No DOM, so tests run in plain Node.

const num = (x) => { const v = Number(x); return Number.isFinite(v) && v > 0 ? v : 0; };

/** Gallons a year from miles driven and miles per gallon. */
export function gallonsPerYear(miles, mpg) {
  const m = num(miles), g = num(mpg);
  return g > 0 ? m / g : 0;
}

/** Dollars of tax a year: gallons times cents per gallon. */
export function taxPerYear(gallons, centsPerGallon) {
  return (num(gallons) * num(centsPerGallon)) / 100;
}

/** Full driver picture: gallons, federal tax, average state tax, both per year and per month. */
export function driverTax({ miles, mpg, fuel = 'gasoline' }, fuelTax) {
  const gal = gallonsPerYear(miles, mpg);
  const fedCents = fuel === 'diesel' ? fuelTax.dieselCents : fuelTax.gasolineCents;
  const stateCents = fuel === 'diesel' ? fuelTax.stateAvgDieselCents : fuelTax.stateAvgGasolineCents;
  const federal = taxPerYear(gal, fedCents);
  const state = taxPerYear(gal, stateCents);
  return { gallons: gal, federal, state, federalPerMonth: federal / 12, statePerMonth: state / 12 };
}

/** Annualize an extension-period amount the way FHWA does (period share = days / 365). */
export function annualize(amount, days) {
  return days > 0 ? (num(amount) * 365) / days : 0;
}

/** Dollars per day of formula highway money for a state over the extension period. */
export function perDay(amount, days) {
  return days > 0 ? num(amount) / days : 0;
}

/** States ranked by extension amount, largest first, with rank and share of the total. */
export function rankStates(states) {
  const total = states.reduce((s, x) => s + x.extension, 0);
  return [...states]
    .sort((a, b) => b.extension - a.extension)
    .map((s, i) => ({ ...s, rank: i + 1, share: total ? s.extension / total : 0 }));
}

export const round2 = (x) => Math.round(x * 100) / 100;

export function usd(x, digits = 0) {
  const v = Number.isFinite(x) ? x : 0;
  return v.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: digits, maximumFractionDigits: digits });
}

/** Short money: $1.46 billion, $287.9 million. */
export function usdShort(x) {
  const v = Number.isFinite(x) ? x : 0;
  if (v >= 1e9) return `$${(v / 1e9).toFixed(2)} billion`;
  if (v >= 1e6) return `$${(v / 1e6).toFixed(1)} million`;
  return usd(v);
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
