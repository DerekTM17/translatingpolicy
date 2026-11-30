import { test } from 'node:test';
import assert from 'node:assert/strict';
import { annualOutOfPocket, capThreshold, capMonth, compareYears, monthly, discountPct, daysUntil, smoothedMonthly } from '../src/lib/benefit.js';
import benefit from '../src/data/benefit.json' with { type: 'json' };
import drugs from '../src/data/drugs.json' with { type: 'json' };

const p26 = benefit.years['2026'];
const p27 = benefit.years['2027'];

test('below deductible you pay everything', () => {
  assert.equal(annualOutOfPocket(500, p27), 500);
  assert.equal(annualOutOfPocket(700, p27), 700);
});

test('after deductible you pay 25 percent', () => {
  assert.equal(annualOutOfPocket(1700, p27), 700 + 250);
});

test('cap holds', () => {
  assert.equal(annualOutOfPocket(100000, p27), 2400);
  assert.equal(annualOutOfPocket(100000, p26), 2100);
});

test('cap thresholds match hand math', () => {
  assert.equal(capThreshold(p27), 7500);
  assert.equal(capThreshold(p26), 6555);
});

test('monthly rows sum to annual', () => {
  const rows = monthly(959, p27);
  const sum = rows.reduce((s, r) => s + r.paid, 0);
  assert.equal(Math.round(sum * 100) / 100, annualOutOfPocket(959 * 12, p27));
  assert.equal(rows.length, 12);
});

test('cap month and smoothing', () => {
  assert.equal(capMonth(7500, p27), 1);
  assert.equal(capMonth(100, p27), null);
  assert.equal(smoothedMonthly(10000, p27), 200);
});

test('year compare for a heavy user is the $300 cap rise', () => {
  assert.deepEqual(compareYears(5000, benefit.years), { y2026: 2100, y2027: 2400, change: 300 });
});

test('drug discounts match the published percentages', () => {
  const pct = Object.fromEntries(drugs.drugs.map((d) => [d.name, discountPct(d)]));
  assert.equal(pct['Ozempic; Rybelsus; Wegovy'], 71);
  assert.equal(pct['Janumet; Janumet XR'], 85);
  assert.equal(pct['Austedo; Austedo XR'], 38);
  assert.equal(drugs.drugs.length, 15);
});

test('countdown counts Eastern days', () => {
  assert.equal(daysUntil('2026-12-07', new Date('2026-11-30T03:00:00Z')), 8); // 10 PM ET Nov 29
  assert.equal(daysUntil('2026-12-07', new Date('2026-11-30T12:00:00Z')), 7);
});
