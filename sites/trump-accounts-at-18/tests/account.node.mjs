import { test } from 'node:test';
import assert from 'node:assert/strict';
import rules from '../src/data/rules.json' with { type: 'json' };
import { eligibility, capMonthly, monthsToPayout, project } from '../src/lib/account.js';

const close = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `${a} vs ${b}`);

test('2026 baby gets the $1,000 seed, not the Dell $250', () => {
  const e = eligibility(2026, rules);
  assert.equal(e.seed, true); assert.equal(e.dell, false); assert.equal(e.payoutYear, 2044);
});

test('2018 child: no seed, Dell pledge eligible by age', () => {
  const e = eligibility(2018, rules);
  assert.equal(e.seed, false); assert.equal(e.dell, true);
});

test('2012 child is too old for Dell, still has an account', () => {
  const e = eligibility(2012, rules);
  assert.equal(e.hasAccount, true); assert.equal(e.dell, false);
});

test('a child who turned 18 in 2026 has no account', () => {
  assert.equal(eligibility(2008, rules).hasAccount, false);
});

test('months from July 2026 to Jan 1, 2044', () => {
  assert.equal(monthsToPayout(2026), 210);
});

test('shared $5,000 limit trims the family deposit', () => {
  const c = capMonthly(400, 2500, rules);
  close(c.monthly, 2500 / 12); assert.equal(c.capped, true);
  assert.equal(capMonthly(100, 0, rules).capped, false);
});

test('zero return just adds up deposits', () => {
  const p = project({ birthYear: 2026, oneTime: 1000, monthly: 50, rate: 0 });
  close(p.value, 1000 + 50 * 210); close(p.growth, 0);
});

test('$1,000 alone at 6% matches closed-form compounding', () => {
  const p = project({ birthYear: 2026, oneTime: 1000, rate: 0.06 });
  // deposited in month 1 after that month's growth, so it compounds 209 months
  close(p.value, 1000 * Math.pow(1.06, 209 / 12), 0.01);
});

test('series ends at the payout balance', () => {
  const p = project({ birthYear: 2026, oneTime: 1000, monthly: 25, rate: 0.08 });
  close(p.series.at(-1).value, p.value); assert.equal(p.series.at(-1).year, 2044);
});
