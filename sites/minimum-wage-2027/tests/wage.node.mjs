import { test } from 'node:test';
import assert from 'node:assert/strict';
import { effective, annual, compare, federalInTodaysDollars, federalLostPct, counts } from '../src/lib/wage.js';
import data from '../src/data/wages.json' with { type: 'json' };

const by = Object.fromEntries(data.states.map((s) => [s.code, s]));

test('federal floor applies where the state has none or a lower rate', () => {
  assert.equal(effective(null), 7.25);
  assert.equal(effective(5.15), 7.25);
  assert.equal(effective(15), 15);
});

test('full-time yearly pay', () => {
  assert.equal(annual(7.25, 40), 15080);
  assert.equal(annual(17.73, 40), 36878.4);
});

test('Virginia full time gains $2,038.40 a year', () => {
  const c = compare(by.VA, 40);
  assert.equal(c.hourlyRaise, 0.98);
  assert.equal(c.annualRaise, 2038.4);
});

test('Washington matches the 3.5% L&I announcement', () => {
  assert.equal(Math.round(compare(by.WA, 40).pct * 10) / 10, 3.5);
});

test('a $7.25 state shows no change', () => {
  const c = compare(by.TX, 40);
  assert.equal(c.annualRaise, 0);
  assert.equal(c.overFederalYear, 0);
});

test('inflation-adjusted federal rate', () => {
  assert.equal(federalInTodaysDollars(data.federal), 11.36);
  assert.equal(Math.round(federalLostPct(data.federal)), 36);
});

test('counts', () => {
  const n = counts(data.states);
  assert.equal(n.total, 51);
  assert.equal(n.rising, 16);
  assert.equal(n.atFederal, 20);
});
