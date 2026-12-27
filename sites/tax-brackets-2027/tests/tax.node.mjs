import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../src/data/tax.json' with { type: 'json' };
import { taxOnTaxable, estimate, compare, childCredit, standardDeduction, breakEvenIncome, marginalRate } from '../src/lib/tax.js';

test('2027 bracket base amounts match Rev. Proc. 2026-35', () => {
  for (const [status, bases] of Object.entries(data.checks['2027'])) {
    const uppers = data.years['2027'].upperBounds[status];
    uppers.forEach((u, i) => assert.equal(taxOnTaxable(data, '2027', status, u), bases[i], `${status} at ${u}`));
  }
});

test('zero and negative taxable income owe nothing', () => {
  assert.equal(taxOnTaxable(data, '2027', 'single', 0), 0);
  assert.equal(estimate(data, { year: '2027', status: 'single', income: 10000 }).after, 0);
});

test('single, $60,000: hand calculation', () => {
  // 2026: taxable 43,900 -> 1,240 + 12% x 31,500 = 5,020. 2027: taxable 43,400 -> 1,280 + 12% x 30,600 = 4,952.
  const c = compare(data, { status: 'single', income: 60000 });
  assert.equal(c.y2026.after, 5020);
  assert.equal(c.y2027.after, 4952);
  assert.equal(c.change, -68);
});

test('standard deduction adds aged amount per person', () => {
  assert.equal(standardDeduction(data, '2027', 'mfj', 2), 33200 + 3400);
  assert.equal(standardDeduction(data, '2027', 'single', 1), 16600 + 2100);
  assert.equal(standardDeduction(data, '2027', 'single', 2), 16600 + 2100);
});

test('child tax credit phases out $50 per $1,000 over threshold', () => {
  assert.equal(childCredit(data, '2027', 'mfj', 400000, 2), 4600);
  assert.equal(childCredit(data, '2027', 'mfj', 410000, 2), 4100);
  assert.equal(childCredit(data, '2027', 'single', 200500, 1), 2250);
});

test('marginal rate reads the right bracket', () => {
  assert.equal(marginalRate(data, '2027', 'single', 52025), 0.12);
  assert.equal(marginalRate(data, '2027', 'single', 52026), 0.22);
});

test('break-even income is above current income when brackets widen', () => {
  const be = breakEvenIncome(data, { status: 'single', income: 60000 });
  assert.ok(be > 60000 && be < 61000, `got ${be}`);
});
