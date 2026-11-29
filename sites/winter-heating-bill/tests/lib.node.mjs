import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { billFor, daysUntil, fmtDate, fmtPct, fmtUsd, liheapTotal, monthlyFor, priorFrom, regionForState } from '../src/lib.js';

const data = JSON.parse(readFileSync(new URL('../src/data/heating.json', import.meta.url)));

test('states map to Census regions', () => {
  assert.equal(regionForState(data, 'ME'), 'Northeast');
  assert.equal(regionForState(data, 'OH'), 'Midwest');
  assert.equal(regionForState(data, 'DC'), 'South');
  assert.equal(regionForState(data, 'AK'), 'West');
  assert.equal(regionForState(data, 'PR'), null);
});

test('priorFrom inverts the percent change', () => {
  // 2115 / 1.21 = 1747.93...
  assert.ok(Math.abs(priorFrom(2115, 21) - 1747.93) < 0.01);
  assert.equal(priorFrom(1164, 0), 1164);
  assert.throws(() => priorFrom(10, -100));
});

test('billFor uses the regional figure when EIA has one', () => {
  const b = billFor(data, 'Northeast', 'gas');
  assert.equal(b.scope, 'region');
  assert.equal(b.value, 879);
  assert.ok(b.delta < 0);
});

test('billFor falls back to U.S. for heating oil and western propane', () => {
  const oil = billFor(data, 'Northeast', 'oil');
  assert.equal(oil.scope, 'us');
  assert.equal(oil.value, 2115);
  assert.ok(Math.abs(oil.delta - 367.07) < 0.01, String(oil.delta));
  const pw = billFor(data, 'West', 'propane');
  assert.equal(pw.scope, 'us');
  assert.equal(pw.value, 1246);
  assert.throws(() => billFor(data, 'West', 'coal'));
});

test('monthly bars sum to the season total within rounding', () => {
  for (const f of data.fuels) {
    const sum = monthlyFor(data, f.id).reduce((a, m) => a + m.value, 0);
    assert.ok(Math.abs(sum - data.expenditure[f.id].US[0]) <= 3, `${f.id} ${sum}`);
  }
});

test('LIHEAP totals and deadline countdown', () => {
  const sen = data.liheap.positions.find((p) => p.who.startsWith('Senate'));
  assert.ok(Math.abs(liheapTotal(sen) - 5.07) < 1e-9);
  assert.equal(liheapTotal(data.liheap.positions[0]), 0);
  assert.equal(daysUntil('2026-12-11', new Date(2026, 10, 28, 21, 17)), 13);
  assert.equal(daysUntil('2026-12-11', new Date(2026, 11, 11, 23, 0)), 0);
});

test('formatters', () => {
  assert.equal(fmtUsd(367.07), '$367');
  assert.equal(fmtPct(21), '+21%');
  assert.equal(fmtPct(-9), '-9%');
  assert.equal(fmtDate('2026-12-11'), 'Dec 11, 2026');
});
