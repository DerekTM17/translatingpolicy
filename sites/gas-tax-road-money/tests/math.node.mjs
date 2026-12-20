import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as m from '../src/lib.js';
import data from '../src/data/roads.json' with { type: 'json' };

const ft = data.fuelTax;

test('gallons a year is miles over mpg, and bad input gives zero', () => {
  assert.equal(m.gallonsPerYear(12000, 25), 480);
  assert.equal(m.gallonsPerYear(12000, 0), 0);
  assert.equal(m.gallonsPerYear('abc', 25), 0);
  assert.equal(m.gallonsPerYear(-100, 25), 0);
});

test('12,000 miles at 25 mpg pays $88.32 a year in federal gas tax', () => {
  const t = m.driverTax({ miles: 12000, mpg: 25, fuel: 'gasoline' }, ft);
  assert.equal(m.round2(t.federal), 88.32);
  assert.equal(m.round2(t.federalPerMonth), 7.36);
  assert.equal(m.round2(t.state), 159.7);
});

test('diesel uses 24.4 cents', () => {
  const t = m.driverTax({ miles: 10000, mpg: 20, fuel: 'diesel' }, ft);
  assert.equal(m.round2(t.federal), 122);
});

test('annualize matches FHWA total: extension amount times 365 over 72', () => {
  const a = m.annualize(data.extension.authorizedTotal, 72);
  assert.ok(Math.abs(a - data.extension.annualizedTotal) < 1, `got ${a}`);
  assert.equal(m.annualize(100, 0), 0);
});

test('state rows sum to the FHWA apportioned total, 51 rows', () => {
  assert.equal(data.states.length, 51);
  const sum = data.states.reduce((s, x) => s + x.extension, 0);
  assert.equal(sum, data.extension.apportionedTotal);
});

test('ranking: Texas first, California second, shares sum to 1', () => {
  const r = m.rankStates(data.states);
  assert.equal(r[0].name, 'Texas');
  assert.equal(r[1].name, 'California');
  assert.equal(r[0].rank, 1);
  assert.ok(Math.abs(r.reduce((s, x) => s + x.share, 0) - 1) < 1e-9);
});

test('Virginia: about $1.46 billion a year and $4.0 million a day', () => {
  const va = data.states.find((s) => s.name === 'Virginia');
  assert.equal(m.usdShort(m.annualize(va.extension, 72)), '$1.46 billion');
  assert.equal(m.usdShort(m.perDay(va.extension, 72)), '$4.0 million');
});

test('days to deadline by calendar date', () => {
  assert.equal(m.daysBetween('2026-12-07', '2026-12-11'), 4);
  assert.equal(m.daysBetween('2026-10-01', '2026-12-11'), 71);
});
