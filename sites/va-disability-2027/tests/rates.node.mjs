import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import * as L from '../src/lib.js';

const rates = JSON.parse(readFileSync(new URL('../src/data/rates.json', import.meta.url), 'utf8'));

test('100% veteran alone: $4,080.37, up $141.79 a month', () => {
  const c = L.compare(rates, { rating: 100 });
  assert.equal(c.now, 4080.37);
  assert.equal(c.before, 3938.58);
  assert.equal(c.monthly, 141.79);
  assert.equal(c.yearly, 1701.48);
});

test('10% and 20% ignore dependents', () => {
  assert.equal(L.monthlyPay(rates, '2027', { rating: 10, spouse: true, kids: 2 }), 186.92);
  assert.equal(L.monthlyPay(rates, '2027', { rating: 20 }), 369.50);
});

test('70% with spouse and one child matches the VA table', () => {
  assert.equal(L.monthlyPay(rates, '2027', { rating: 70, spouse: true, kids: 1 }), 2148.55);
  assert.equal(L.monthlyPay(rates, '2026', { rating: 70, spouse: true, kids: 1 }), 2074.45);
});

test('extra children and spouse aid and attendance add VA amounts', () => {
  // 100%, spouse, 3 kids under 18, 1 in school, spouse A&A: 4474.47 + 2*113.04 + 365.14 + 208.66
  assert.equal(L.monthlyPay(rates, '2027', { rating: 100, spouse: true, kids: 3, school: 1, spouseAA: true }), 5274.35);
});

test('spouse aid and attendance needs a spouse', () => {
  assert.equal(L.monthlyPay(rates, '2027', { rating: 50, spouseAA: true }), 1173.68);
});

test('every rating rose by about 3.6% for a veteran alone', () => {
  for (const r of L.RATINGS) {
    const c = L.compare(rates, { rating: r });
    assert.ok(c.pct > 3.5 && c.pct < 3.7, `${r}% rose ${c.pct}%`);
  }
});

test('combined rating follows 38 CFR 4.25', () => {
  assert.deepEqual(L.combinedRating([50, 30]), { exact: 65, rounded: 70 });
  assert.deepEqual(L.combinedRating([60, 40, 20]), { exact: 81, rounded: 80 });
  assert.deepEqual(L.combinedRating([30, 10, 10]), { exact: 43, rounded: 40 });
  assert.deepEqual(L.combinedRating([100, 50]), { exact: 100, rounded: 100 });
  assert.deepEqual(L.combinedRating([]), { exact: 0, rounded: 0 });
});

test('data has no en or em dashes', () => {
  const raw = readFileSync(new URL('../src/data/rates.json', import.meta.url), 'utf8');
  assert.equal(/[–—]/.test(raw), false);
});
