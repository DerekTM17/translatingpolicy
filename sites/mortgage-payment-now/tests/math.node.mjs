import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as m from '../src/lib.js';
import rates from '../src/data/rates.json' with { type: 'json' };

test('monthly payment matches the standard amortization formula', () => {
  assert.equal(m.round2(m.monthlyPI(320000, 7.23, 30)), 2178.62);
  assert.equal(m.round2(m.monthlyPI(320000, 6.22, 30)), 1964.06);
  assert.equal(m.round2(m.monthlyPI(320000, 6.51, 15)), 2789.3);
  assert.equal(m.monthlyPI(0, 7, 30), 0);
  assert.equal(m.round2(m.monthlyPI(360000, 0, 30)), 1000);
});

test('loanForPayment inverts monthlyPI', () => {
  const pay = m.monthlyPI(250000, 7.23, 30);
  assert.equal(Math.round(m.loanForPayment(pay, 7.23, 30)), 250000);
});

test('a $320,000 30 year loan costs about $214.57 more a month than a year ago', () => {
  const c = m.compare(320000, rates.pmms.thirty.now, rates.pmms.thirty.yearAgo, 30);
  assert.equal(m.round2(c.perMonth), 214.57);
  assert.equal(Math.round(c.perYear), 2575);
  assert.equal(Math.round(c.sameBudgetLoan), 288484);
  assert.equal(Math.round(c.buyingPowerLost), 31516);
});

test('loan amount from price and down payment, clamped', () => {
  assert.equal(m.loanAmount(400000, 20), 320000);
  assert.equal(m.loanAmount(400000, 150), 0);
  assert.equal(m.loanAmount(400000, -5), 400000);
});

test('conforming limit status for 2027', () => {
  const { baseline2027: b, ceiling2027: c } = rates.loanLimits;
  assert.equal(m.limitStatus(855400, b, c), 'conforming');
  assert.equal(m.limitStatus(855401, b, c), 'high-cost');
  assert.equal(m.limitStatus(1283100, b, c), 'high-cost');
  assert.equal(m.limitStatus(1283101, b, c), 'jumbo');
});

test('loan limit figures hang together', () => {
  const L = rates.loanLimits;
  assert.equal(L.baseline2027 - L.baseline2026, 22650);
  assert.equal(L.ceiling2027, Math.round(L.baseline2027 * 1.5));
  assert.equal(L.ceiling2026, Math.round(L.baseline2026 * 1.5));
  assert.equal(L.akhiBaseline2027, L.ceiling2027);
});

test('rates went up from a year ago and sources are https', () => {
  const p = rates.pmms;
  assert.ok(p.thirty.now > p.thirty.yearAgo && p.fifteen.now > p.fifteen.yearAgo);
  assert.match(p.url, /^https:\/\/www\.freddiemac\.com\//);
  assert.match(rates.fed.url, /^https:\/\/www\.federalreserve\.gov\//);
  assert.equal(rates.fed.upper - rates.fed.lower, 0.25);
});

test('total interest over the term', () => {
  assert.ok(m.totalInterest(320000, 7.23, 30) > 460000);
  assert.equal(Math.round(m.totalInterest(320000, 7.23, 30)), Math.round(m.monthlyPI(320000, 7.23, 30) * 360 - 320000));
});
