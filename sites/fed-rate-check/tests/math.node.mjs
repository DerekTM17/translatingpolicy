import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as m from '../src/lib.js';
import rates from '../src/data/rates.json' with { type: 'json' };

test('monthly interest is balance times rate over 12', () => {
  assert.equal(m.round2(m.monthlyInterest(6000, 22.36)), 111.8);
  assert.equal(m.monthlyInterest(-50, 20), 0);
  assert.equal(m.monthlyInterest('abc', 20), 0);
});

test('a quarter point on $6,000 of card debt is $1.25 a month, $15 a year', () => {
  const d = m.debtChange(6000, 0.25);
  assert.equal(m.round2(d.perMonth), 1.25);
  assert.equal(m.round2(d.perYear), 15);
});

test('a half point on a $50,000 HELOC is $250 a year', () => {
  assert.equal(m.round2(m.debtChange(50000, 0.5).perYear), 250);
});

test('savings pass-through is clamped between 0 and 1', () => {
  assert.equal(m.round2(m.savingsChange(10000, 0.25, 0.5)), 12.5);
  assert.equal(m.round2(m.savingsChange(10000, 0.25, 2)), 25);
  assert.equal(m.savingsChange(10000, 0.25, -1), 0);
});

test('net yearly: debt cost minus savings gain; hold changes nothing', () => {
  const h = { card: 6000, heloc: 50000, savings: 10000, passThrough: 0.5 };
  const r = m.netYearly(h, 0.25);
  assert.equal(m.round2(r.debt), 140);
  assert.equal(m.round2(r.save), 12.5);
  assert.equal(m.round2(r.net), -127.5);
  assert.equal(m.netYearly(h, 0).net, 0);
});

test('prime is the top of the range plus 3 and matches the H.15 value today', () => {
  assert.equal(m.primeAfter(rates.fedFunds.upper, 0), rates.prime.value);
  assert.equal(m.primeAfter(4.0, 0.25), 7.25);
  assert.equal(m.primeAfter(4.0, 0.5), 7.5);
});

test('countdown to the decision uses the New York date', () => {
  assert.equal(m.todayInEastern(new Date('2026-12-06T04:59:00Z')), '2026-12-05');
  assert.equal(m.todayInEastern(new Date('2026-12-06T05:00:00Z')), '2026-12-06');
  assert.equal(m.daysBetween('2026-12-05', rates.meeting.decisionDate), 4);
});

test('data file holds sources for every figure', () => {
  for (const k of ['meeting', 'prime', 'effectiveFedFunds', 'creditCard', 'minutesSignal']) assert.match(rates[k].url, /^https:\/\/www\.federalreserve\.gov\//);
  assert.equal(rates.fedFunds.upper - rates.fedFunds.lower, 0.25);
});
