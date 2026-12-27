import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as m from '../src/lib.js';
import data from '../src/data/prices.json' with { type: 'json' };

const startQty = Object.fromEntries(data.items.map((i) => [i.id, i.qty]));

test('the starter cart costs $51.66 a week at October 2026 prices', () => {
  const t = m.cartTotals(data.items, startQty, data.categories);
  assert.equal(m.round2(t.now), 51.66);
  assert.equal(m.round2(t.lastMonth), 51.9);
});

test('starter cart is about 32 cents a week more than a year ago, bread left out', () => {
  const t = m.cartTotals(data.items, startQty, data.categories);
  assert.equal(m.round2(t.yearDiff), 0.32);
  assert.equal(t.uncovered, 1);
  assert.equal(m.round2(t.nowComparable), 49.8);
});

test('a dozen eggs at $2.32 was about $2.92 a year ago (-20.6%)', () => {
  assert.equal(m.round2(m.yearAgoPrice(2.32, -20.6)), 2.92);
});

test('a group with no USDA figure gives no year-ago price', () => {
  assert.equal(m.yearAgoPrice(1.861, null), null);
});

test('bad quantities count as zero and are capped at 99', () => {
  assert.equal(m.qtyOf('abc'), 0);
  assert.equal(m.qtyOf(-3), 0);
  assert.equal(m.qtyOf(500), 99);
  const t = m.cartTotals(data.items, { eggs: '' }, data.categories);
  assert.equal(t.now, 0);
});

test('USDA 2027 forecast of 1.9% on a $100 cart is $101.90', () => {
  assert.equal(m.round2(m.nextYear(100, 1.9)), 101.9);
  assert.equal(m.round2(m.perYear(0.5)), 26);
});

test('countdown to the Dec 10 CPI uses the New York date', () => {
  assert.equal(m.todayInEastern(new Date('2026-12-09T04:59:00Z')), '2026-12-08');
  assert.equal(m.daysBetween('2026-12-08', data.nextRelease.date), 2);
});

test('every item has a known category and every source is https', () => {
  for (const it of data.items) assert.ok(data.categories[it.cat], it.id);
  for (const k of ['priceSource', 'changeSource', 'nextRelease']) assert.match(data[k].url, /^https:\/\//);
});
