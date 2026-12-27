// Pure math for Your Grocery Cart. No network, no storage.

export const round2 = (v) => Math.round((Number(v) + Number.EPSILON) * 100) / 100;
export const qtyOf = (v) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? Math.min(n, 99) : 0; };

export function usd(v) {
  const n = Number(v) || 0;
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// Price about a year ago, backed out from the USDA category change. null when USDA gives no figure.
export function yearAgoPrice(price, changePct) {
  if (changePct === null || changePct === undefined) return null;
  return price / (1 + changePct / 100);
}

// One line of the cart: cost now, estimated cost a year ago, and the month to month change.
export function line(item, qty, categories) {
  const q = qtyOf(qty);
  const change = categories[item.cat]?.change ?? null;
  const ago = yearAgoPrice(item.oct2026, change);
  return {
    id: item.id,
    name: item.name,
    qty: q,
    now: q * item.oct2026,
    lastMonth: q * item.sep2026,
    yearAgo: ago === null ? null : q * ago,
    change,
  };
}

// Totals for a week's cart. Year-ago figures cover only lines with a USDA category change.
export function cartTotals(items, quantities, categories) {
  const lines = items.map((it) => line(it, quantities[it.id], categories)).filter((l) => l.qty > 0);
  const now = lines.reduce((s, l) => s + l.now, 0);
  const lastMonth = lines.reduce((s, l) => s + l.lastMonth, 0);
  const comparable = lines.filter((l) => l.yearAgo !== null);
  const nowComparable = comparable.reduce((s, l) => s + l.now, 0);
  const yearAgo = comparable.reduce((s, l) => s + l.yearAgo, 0);
  return {
    lines,
    now,
    lastMonth,
    yearAgo,
    nowComparable,
    yearDiff: nowComparable - yearAgo,
    uncovered: lines.length - comparable.length,
  };
}

// A weekly difference over a year (52 weeks).
export const perYear = (weekly) => weekly * 52;

// What the cart would cost next year if prices follow the USDA 2027 food-at-home forecast.
export const nextYear = (weeklyNow, pct) => weeklyNow * (1 + pct / 100);

export function todayInEastern(d = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}
export function daysBetween(a, b) {
  return Math.round((Date.UTC(...b.split('-').map((n, i) => (i === 1 ? n - 1 : +n))) - Date.UTC(...a.split('-').map((n, i) => (i === 1 ? n - 1 : +n)))) / 86400000);
}
