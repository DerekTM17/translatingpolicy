import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { jobChanges, wageChange, fmtJobs, fmtMoney, rankByMonth } from '../src/lib.js';

const data = JSON.parse(readFileSync(new URL('../src/data/jobs.json', import.meta.url), 'utf8'));
const byId = Object.fromEntries(data.industries.map((i) => [i.id, i]));

test('total nonfarm change matches the BLS headline (-6,000)', () => {
  assert.equal(jobChanges(byId.total).monthK, data.headline.novChange);
});

test('November industry changes match BLS Table B-1', () => {
  assert.equal(jobChanges(byId.healthcare).monthK, 17);
  assert.equal(jobChanges(byId.manufacturing).monthK, 13);
  assert.equal(jobChanges(byId.leisure).monthK, -31);
  assert.equal(jobChanges(byId.finance).monthK, -5);
  assert.equal(jobChanges(byId.federal).monthK, -7);
});

test('federal jobs down 63,000 over the year', () => {
  assert.equal(jobChanges(byId.federal).yearK, -63);
  assert.equal(fmtJobs(jobChanges(byId.federal).yearK), '-63,000');
});

test('private pay rose 3.0% over the year, matching the BLS release', () => {
  assert.equal(wageChange(data.wages.private, data.prices.cpi12mo).pct, 3);
});

test('retail pay lags prices; yearly math on a 40 hour week', () => {
  const w = wageChange(data.wages.retail, 3.4);
  assert.equal(w.pct, 2.4);
  assert.equal(w.yearlyRaise, 1290); // 0.62 x 2080
  assert.equal(w.keepUp, 1832); // 25.91 x 3.4% x 2080
  assert.equal(w.beatsPrices, false);
});

test('no wage row returns null (government)', () => {
  assert.equal(wageChange(undefined, 3.4), null);
});

test('formatting', () => {
  assert.equal(fmtJobs(0), '0');
  assert.equal(fmtJobs(17.0), '+17,000');
  assert.equal(fmtMoney(-542, { sign: true }), '-$542');
});

test('ranking leaves out the total and the double counted leisure parent', () => {
  const r = rankByMonth(data.industries);
  assert.ok(!r.find((x) => x.id === 'total' || x.id === 'leisure'));
  assert.equal(r[0].monthK, 17); // health care and professional services tie at +17,000
  assert.ok(['healthcare', 'professional'].includes(r[0].id));
  assert.equal(r[r.length - 1].id, 'food');
});
