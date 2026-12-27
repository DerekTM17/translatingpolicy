import { test } from 'node:test';
import assert from 'node:assert/strict';
import data from '../src/data/prices.json' with { type: 'json' };
import { yearAgoPrice, monthlyCost, compare, extremes, steoGrowth, pct } from '../src/lib/bill.js';

const st = (c) => data.states.find((s) => s.code === c);

test('published year-ago price is used as is', () => {
  assert.equal(yearAgoPrice(st('HI')), 39.53);
});

test('derived year-ago price matches published ones within rounding', () => {
  for (const s of data.states.filter((x) => x.sep2025 != null)) {
    const derived = s.sep2026 / (1 + s.yoyPct / 100);
    assert.ok(Math.abs(derived - s.sep2025) <= 0.1, `${s.code} ${derived} vs ${s.sep2025}`);
  }
});

test('Virginia year-ago price from EIA Table 5.6.A', () => {
  assert.equal(yearAgoPrice(st('VA')), 16.61);
});

test('monthly cost: 900 kWh at 18.17 cents', () => {
  assert.equal(monthlyCost(900, 18.17), 163.53);
});

test('Hawaii at 900 kWh pays about $79 more a month than a year ago', () => {
  const c = compare(st('HI'), 900, data.us, data.steo);
  assert.equal(c.m26, 434.79);
  assert.equal(c.m25, 355.77);
  assert.equal(c.monthDiff, 79.02);
  assert.equal(c.yearDiff, 948.24);
});

test('a falling state shows a negative difference', () => {
  const c = compare(st('CT'), 900, data.us, data.steo);
  assert.ok(c.yearDiff < 0);
});

test('STEO growth 2026 to 2027 is about 2.7%', () => {
  assert.ok(Math.abs(steoGrowth(data.steo) - 0.0275) < 0.001);
});

test('extremes: Hawaii highest, Nevada lowest, Hawaii biggest rise', () => {
  const e = extremes(data.states);
  assert.equal(e.high.code, 'HI');
  assert.equal(e.low.code, 'NV');
  assert.equal(e.low.sep2026, 13.25);
  assert.deepEqual(e.biggestRise.map((s) => s.code), ['HI', 'ID', 'ME']);
  assert.equal(e.biggestFall[0].code, 'CT');
});

test('pct formats sign', () => {
  assert.equal(pct(2.2), '+2.2%');
  assert.equal(pct(-3.2), '-3.2%');
});
