import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { povertyLine, rapPct, rapMonthly, amortized, tieredYears, ibrMonthly, comparePlans } from '../src/lib.js';

const rules = JSON.parse(readFileSync(new URL('../src/data/rules.json', import.meta.url)));

test('poverty line, 2026 HHS', () => {
  assert.equal(povertyLine(rules, 'contiguous', 1), 15960);
  assert.equal(povertyLine(rules, 'contiguous', 4), 15960 + 3 * 5680);
  assert.equal(povertyLine(rules, 'alaska', 2), 19950 + 7100);
});

test('RAP percentage applies to the whole AGI by bracket', () => {
  assert.equal(rapPct(rules, 10000), 0);
  assert.equal(rapPct(rules, 15000), 0.01);
  assert.equal(rapPct(rules, 20000), 0.01);
  assert.equal(rapPct(rules, 20001), 0.02);
  assert.equal(rapPct(rules, 55000), 0.05);
  assert.equal(rapPct(rules, 250000), 0.10);
});

test('RAP monthly: dependents and $10 floor', () => {
  assert.equal(rapMonthly(rules, 8000, 0), 10);
  assert.equal(rapMonthly(rules, 60000, 0), 250);      // 5% of 60k / 12
  assert.equal(rapMonthly(rules, 60000, 2), 150);      // minus $100
  assert.equal(rapMonthly(rules, 25000, 3), 10);       // 41.67 - 150 -> floor
});

test('amortization and tiered terms', () => {
  assert.ok(Math.abs(amortized(30000, 0.06, 10) - 333.06) < 0.01);
  assert.equal(amortized(10000, 0, 10), 10000 / 120);
  assert.equal(tieredYears(rules, 24999), 10);
  assert.equal(tieredYears(rules, 25000), 15);
  assert.equal(tieredYears(rules, 99999), 20);
  assert.equal(tieredYears(rules, 100000), 25);
});

test('IBR: 10% above 150% poverty, capped at 10 year standard', () => {
  const m = ibrMonthly(rules, 60000, 1, 'contiguous', 'legacy', 100000, 0.06);
  assert.ok(Math.abs(m - ((60000 - 1.5 * 15960) * 0.10) / 12) < 1e-9);
  const capped = ibrMonthly(rules, 200000, 1, 'contiguous', 'pre2014', 10000, 0.05);
  assert.ok(Math.abs(capped - amortized(10000, 0.05, 10)) < 1e-9);
  assert.equal(ibrMonthly(rules, 20000, 1, 'contiguous', 'legacy', 30000, 0.05), 0);
});

test('plan eligibility by cohort', () => {
  const base = { agi: 50000, householdSize: 1, dependents: 0, region: 'contiguous', balance: 40000, rate: 0.06 };
  assert.deepEqual(comparePlans(rules, { ...base, cohort: 'new' }).plans.map((p) => p.id), ['rap', 'tiered']);
  assert.deepEqual(comparePlans(rules, { ...base, cohort: 'legacy' }).plans.map((p) => p.id), ['rap', 'ibr', 'standard']);
});
