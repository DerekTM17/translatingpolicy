// Pure math for Your 2027 Savings Limits. Every figure comes from src/data/limits.json (IRS IR-2026-136).

export const STATUS_LABELS = {
  single: 'Single',
  hoh: 'Head of household',
  mfj: 'Married filing jointly',
  mfs: 'Married filing separately',
};

/** Catch-up band for a given age at the end of the year. */
export function ageBand(age) {
  if (age >= 60 && age <= 63) return '60to63';
  if (age >= 50) return '50plus';
  return 'under50';
}

/** Employee deferral limit for a workplace plan in a given year, or null if the IRS figure is not in our source. */
export function workplaceLimit(limits, age, year = '2027') {
  const w = limits.workplace;
  const band = ageBand(age);
  if (band === 'under50') return w.base[year];
  if (band === '50plus') return w.base[year] + w.catchUp50[year];
  const extra = w.catchUp60to63[year];
  return extra == null ? null : w.base[year] + extra;
}

export function iraLimit(limits, age, year = '2027') {
  return limits.ira.base[year] + (age >= 50 ? limits.ira.catchUp50[year] : 0);
}

/** Dollars per paycheck, rounded to cents. */
export function perPaycheck(amount, periods) {
  if (!periods || periods <= 0) return 0;
  return Math.round((amount / periods) * 100) / 100;
}

/** Plan your 2027 workplace savings: limit, your planned total, room left, change per paycheck to max out. */
export function plan(limits, { age, periods, perCheck }) {
  const limit = workplaceLimit(limits, age, '2027');
  const planned = Math.round(Math.max(0, perCheck) * periods * 100) / 100;
  const room = Math.max(0, Math.round((limit - planned) * 100) / 100);
  const over = Math.max(0, Math.round((planned - limit) * 100) / 100);
  return {
    limit,
    planned,
    room,
    over,
    maxPerCheck: perPaycheck(limit, periods),
    extraPerCheckToMax: perPaycheck(room, periods),
  };
}

/** Roth IRA status for 2027 by modified AGI: full, partial or none. */
export function rothIraStatus(limits, status, magi) {
  const [lo, hi] = limits.rothIraPhaseOut2027[status];
  if (magi < lo) return 'full';
  if (magi >= hi) return 'none';
  return 'partial';
}

/** Saver's credit: at or below the 2027 AGI ceiling means you may qualify (the release gives the ceiling only). */
export function mayGetSaversCredit(limits, status, agi) {
  return agi <= limits.saversCreditIncomeLimit2027[status];
}

export const usd = (n, cents = false) =>
  n == null
    ? 'n/a'
    : n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 });
