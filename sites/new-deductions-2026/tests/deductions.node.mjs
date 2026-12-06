import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../src/data/deductions.json' with { type: 'json' };
import { taxOnTaxable, estimate, deductionsFor, phaseCut, qualifiedOvertime, standardDeduction, marginalRate } from '../src/lib/deductions.js';

const base = { status: 'single', income: 0, tips: 0, overtime: 0, overtimeMode: 'total', carInterest: 0, over65: 0, carNew: true, carUSA: true, carAfter2024: true, carPersonal: true };

test('2026 single bracket base amounts follow from Rev. Proc. 2025-32 tops', () => {
  data.tax2026.upperBounds.single.slice(0, 5).forEach((u, i) => assert.equal(taxOnTaxable(data, 'single', u), data.checks.single[i]));
});

test('server, single, $45,000 with $12,000 tips saves $1,440', () => {
  // taxable 28,900 -> 16,900 after the deduction; every removed dollar was taxed at 12%.
  const r = estimate(data, { ...base, income: 45000, tips: 12000 });
  assert.equal(r.tips.amount, 12000);
  assert.equal(r.saved, 1440);
});

test('tips cap is $25,000 and phases out $100 per $1,000 over $150,000', () => {
  assert.equal(deductionsFor(data, { ...base, income: 100000, tips: 40000 }).tips.amount, 25000);
  assert.equal(deductionsFor(data, { ...base, income: 160000, tips: 40000 }).tips.amount, 24000);
  assert.equal(deductionsFor(data, { ...base, income: 400000, tips: 40000 }).tips.amount, 0);
  assert.equal(deductionsFor(data, { ...base, status: 'mfj', income: 310000, tips: 40000 }).tips.amount, 24000);
});

test('overtime counts only the premium half', () => {
  assert.equal(qualifiedOvertime(9000, 'total'), 3000);
  assert.equal(qualifiedOvertime(3000, 'premium'), 3000);
  const r = estimate(data, { ...base, income: 70000, overtime: 9000 });
  // taxable 53,900 -> 50,900, all in the 22% bracket.
  assert.equal(r.overtime.amount, 3000);
  assert.equal(r.saved, 660);
});

test('overtime cap is $12,500 single, $25,000 joint', () => {
  assert.equal(deductionsFor(data, { ...base, income: 90000, overtime: 20000, overtimeMode: 'premium' }).overtime.amount, 12500);
  assert.equal(deductionsFor(data, { ...base, status: 'mfj', income: 90000, overtime: 30000, overtimeMode: 'premium' }).overtime.amount, 25000);
});

test('married filing separately gets no tips, overtime or senior deduction', () => {
  const d = deductionsFor(data, { ...base, status: 'mfs', income: 50000, tips: 5000, overtime: 3000, over65: 1 });
  assert.equal(d.tips.amount, 0); assert.equal(d.overtime.amount, 0); assert.equal(d.senior.amount, 0);
  assert.equal(d.tips.eligible, false);
});

test('car loan interest: $200 per $1,000 over $100,000, gone at $150,000; used car gets nothing', () => {
  assert.equal(deductionsFor(data, { ...base, income: 80000, carInterest: 2400 }).carLoan.amount, 2400);
  assert.equal(deductionsFor(data, { ...base, status: 'mfj', income: 205000, carInterest: 12000 }).carLoan.amount, 9000);
  assert.equal(deductionsFor(data, { ...base, income: 150000, carInterest: 12000 }).carLoan.amount, 0);
  assert.equal(deductionsFor(data, { ...base, income: 80000, carInterest: 2400, carNew: false }).carLoan.amount, 0);
});

test('senior deduction: $6,000 each, 6% phaseout over $75,000 / $150,000', () => {
  assert.equal(deductionsFor(data, { ...base, status: 'mfj', income: 100000, over65: 2 }).senior.amount, 12000);
  assert.equal(deductionsFor(data, { ...base, status: 'mfj', income: 200000, over65: 2 }).senior.amount, 9000);
  assert.equal(deductionsFor(data, { ...base, income: 175000, over65: 1 }).senior.amount, 0);
  assert.equal(phaseCut(85000, 75000, 60), 600);
});

test('standard deduction adds the regular age extra on top', () => {
  assert.equal(standardDeduction(data, 'mfj', 2), 32200 + 3300);
  assert.equal(standardDeduction(data, 'single', 1), 16100 + 2050);
});

test('no tax owed means nothing to save', () => {
  const r = estimate(data, { ...base, income: 15000, tips: 8000 });
  assert.equal(r.before, 0); assert.equal(r.saved, 0);
});

test('marginal rate reads the right bracket', () => {
  assert.equal(marginalRate(data, 'single', 50400), 0.12);
  assert.equal(marginalRate(data, 'single', 50401), 0.22);
  assert.equal(marginalRate(data, 'single', 700000), 0.37);
});
