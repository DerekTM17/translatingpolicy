import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import * as L from '../src/lib.js';

const limits = JSON.parse(readFileSync(new URL('../src/data/limits.json', import.meta.url), 'utf8'));

test('which test applies in 2027 by birth year', () => {
  assert.equal(L.testFor(1959), 'none');
  assert.equal(L.testFor(1960), 'fraYear');
  assert.equal(L.testFor(1963), 'under');
  assert.equal(L.testFor(1965), 'under');
});

test('2027 limits match the SSA fact sheet', () => {
  assert.equal(limits.earningsTest.underFra['2027'], 25560);
  assert.equal(limits.earningsTest.fraYear['2027'], 67920);
  assert.equal(limits.taxMax['2027'], 192300);
});

test('under FRA: $40,000 earned holds back $7,220', () => {
  assert.equal(L.withheld(limits, { kind: 'under', earnings: 40000 }), 7220);
  assert.equal(L.withheld(limits, { kind: 'under', earnings: 25560 }), 0);
  assert.equal(L.withheld(limits, { kind: 'under', earnings: 20000 }), 0);
});

test('FRA year: $75,000 before the FRA month holds back $2,360', () => {
  assert.equal(L.withheld(limits, { kind: 'fraYear', earnings: 75000 }), 2360);
  assert.equal(L.withheld(limits, { kind: 'none', earnings: 500000 }), 0);
});

test('checks held: $7,220 at $1,500 a month is 5 checks, $280 paid back later', () => {
  assert.deepEqual(L.checksHeld(7220, 1500), { checks: 5, overHeld: 280 });
  assert.deepEqual(L.checksHeld(0, 1500), { checks: 0, overHeld: 0 });
  assert.equal(L.checksHeld(99999, 1500, 12).checks, 12);
  assert.deepEqual(L.checksHeld(3000, 1500), { checks: 2, overHeld: 0 });
});

test('the higher 2027 limit holds back $540 less at the same pay under FRA', () => {
  assert.equal(L.changeFrom2026(limits, { kind: 'under', earnings: 40000 }), 540);
  assert.equal(L.changeFrom2026(limits, { kind: 'fraYear', earnings: 75000 }), 920);
});

test('earnings that use up a full year of a $1,500 benefit under FRA', () => {
  assert.equal(L.earningsThatWipeOut(limits, { kind: 'under', monthlyBenefit: 1500 }), 61560);
});

test('payroll tax cap: top earners pay up to $483.60 more', () => {
  assert.equal(L.extraPayrollTax(limits, 250000), 483.6);
  assert.equal(L.extraPayrollTax(limits, 100000), 0);
  assert.equal(L.extraPayrollTax(limits, 188500), 248);
});

test('data has no en or em dashes', () => {
  const raw = readFileSync(new URL('../src/data/limits.json', import.meta.url), 'utf8');
  assert.equal(/[–—]/.test(raw), false);
});
