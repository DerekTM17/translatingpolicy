import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import * as L from '../src/lib.js';

const limits = JSON.parse(readFileSync(new URL('../src/data/limits.json', import.meta.url), 'utf8'));

test('age bands follow the IRS catch-up rules', () => {
  assert.equal(L.ageBand(49), 'under50');
  assert.equal(L.ageBand(50), '50plus');
  assert.equal(L.ageBand(60), '60to63');
  assert.equal(L.ageBand(63), '60to63');
  assert.equal(L.ageBand(64), '50plus');
});

test('2027 workplace limits match IR-2026-136', () => {
  assert.equal(L.workplaceLimit(limits, 35), 25500);
  assert.equal(L.workplaceLimit(limits, 55), 34000);
  assert.equal(L.workplaceLimit(limits, 61), 37250);
  assert.equal(L.workplaceLimit(limits, 66), 34000);
});

test('2026 60 to 63 limit is unknown in our source, not guessed', () => {
  assert.equal(L.workplaceLimit(limits, 61, '2026'), null);
  assert.equal(L.workplaceLimit(limits, 35, '2026'), 24500);
});

test('IRA limit stays $7,500, $8,600 at 50+', () => {
  assert.equal(L.iraLimit(limits, 30), 7500);
  assert.equal(L.iraLimit(limits, 50), 8600);
});

test('the $1,000 raise is $38.46 a paycheck at 26 paychecks', () => {
  assert.equal(L.perPaycheck(1000, 26), 38.46);
  assert.equal(L.perPaycheck(25500, 26), 980.77);
  assert.equal(L.perPaycheck(25500, 0), 0);
});

test('someone maxed at the 2026 rate is $1,000 short in 2027', () => {
  const p = L.plan(limits, { age: 40, periods: 26, perCheck: 24500 / 26 });
  assert.equal(p.limit, 25500);
  assert.equal(p.room, 1000);
  assert.equal(p.extraPerCheckToMax, 38.46);
  assert.equal(p.over, 0);
});

test('Roth IRA phase-out ranges for 2027', () => {
  assert.equal(L.rothIraStatus(limits, 'single', 157999), 'full');
  assert.equal(L.rothIraStatus(limits, 'single', 160000), 'partial');
  assert.equal(L.rothIraStatus(limits, 'single', 173000), 'none');
  assert.equal(L.rothIraStatus(limits, 'mfj', 255000), 'partial');
});

test("saver's credit ceilings for 2027", () => {
  assert.equal(L.mayGetSaversCredit(limits, 'single', 41500), true);
  assert.equal(L.mayGetSaversCredit(limits, 'single', 41501), false);
  assert.equal(L.mayGetSaversCredit(limits, 'mfj', 83000), true);
});

test('data has no en or em dashes', () => {
  const raw = readFileSync(new URL('../src/data/limits.json', import.meta.url), 'utf8');
  assert.equal(/[–—]/.test(raw), false);
});
