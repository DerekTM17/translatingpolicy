import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { evaluate, EXEMPTIONS } from '../src/lib/checker.js';
import { daysUntil } from '../src/lib/dates.js';

const states = JSON.parse(readFileSync(new URL('../src/data/states.json', import.meta.url)));
const base = { state: 'OH', age: '19to64', medicare: 'no', group: 'adult', exemptions: [], activities: [] };

test('incomplete answers', () => {
  assert.equal(evaluate({ ...base, age: '' }, states).code, 'incomplete');
});
test('non-covered state', () => {
  assert.equal(evaluate({ ...base, state: 'TX' }, states).code, 'not_applicable');
});
test('age outside 19 to 64', () => {
  assert.equal(evaluate({ ...base, age: '65plus' }, states).code, 'not_applicable');
  assert.equal(evaluate({ ...base, age: 'under19' }, states).code, 'not_applicable');
});
test('medicare and other group', () => {
  assert.equal(evaluate({ ...base, medicare: 'yes' }, states).code, 'not_applicable');
  assert.equal(evaluate({ ...base, group: 'other' }, states).code, 'not_applicable');
});
test('exemption wins over activities', () => {
  const r = evaluate({ ...base, exemptions: ['frail'], activities: ['hours'] }, states);
  assert.equal(r.code, 'exempt');
  assert.ok(r.steps.some((s) => s.includes('Oct 29, 2026')));
});
test('each disability group is likely exempt, pending state review', () => {
  for (const key of ['blind_disabled', 'adl', 'frail']) {
    const r = evaluate({ ...base, exemptions: [key] }, states);
    assert.equal(r.code, 'exempt', key);
    assert.match(r.title, /if your state agrees/);
    assert.ok(r.steps.some((s) => s.includes('medical frailty exemption')));
  }
});
test('disability checkbox and unsure guidance include the complete duration test', () => {
  const checkbox = EXEMPTIONS.find(({ key }) => key === 'blind_disabled');
  const result = evaluate({ ...base, exemptions: ['disability_unsure'] }, states);
  const guidance = result.steps.find((step) => /12 months/.test(step)) ?? '';
  for (const copy of [checkbox.label, guidance]) {
    assert.match(copy, /has lasted or is expected to last at least 12 months in a row/i);
    assert.match(copy, /or is expected to result in death/i);
  }
});

test('non-disability exemption keeps the plain exempt title', () => {
  const r = evaluate({ ...base, exemptions: ['pregnant'] }, states);
  assert.equal(r.code, 'exempt');
  assert.match(r.title, /probably do not have to report hours/);
  assert.ok(!r.steps.some((s) => s.includes('Oct 29, 2026')));
});
test('disability that may not fit is not called likely exempt', () => {
  const r = evaluate({ ...base, exemptions: ['disability_unsure'] }, states);
  assert.equal(r.code, 'maybe_exempt');
  assert.ok(!/likely exempt/i.test(r.title));
  assert.ok(r.steps.some((s) => s.includes('state Medicaid agency')));
});
test('unsure disability plus activities still meets, with a frailty pointer', () => {
  const r = evaluate({ ...base, exemptions: ['disability_unsure'], activities: ['hours'] }, states);
  assert.equal(r.code, 'meets');
  assert.ok(r.steps.some((s) => s.includes('medical frailty exemption')));
});
test('a confirmed group outranks an unsure disability', () => {
  assert.equal(evaluate({ ...base, exemptions: ['adl', 'disability_unsure'] }, states).code, 'exempt');
});
test('meets via income', () => {
  assert.equal(evaluate({ ...base, activities: ['income'] }, states).code, 'meets');
});
test('unsure leads to unclear', () => {
  assert.equal(evaluate({ ...base, activities: ['unsure'] }, states).code, 'unclear');
});
test('reported grace period separates checking from coverage loss in New York', () => {
  const r = evaluate({ ...base, state: 'NY' }, states);
  assert.equal(r.code, 'protected');
  assert.match(r.summary, /still check/);
  assert.match(r.summary, /solely.*June 30, 2027.*otherwise qualify/);
  assert.doesNotMatch(r.title, /losing coverage|at risk/);
});
test('a reported grace period with no end date does not invent one', () => {
  const r = evaluate(base, [{ code: 'OH', name: 'Ohio', coverage: 'expansion', holdHarmless: 'yes' }]);
  assert.equal(r.code, 'protected');
  assert.match(r.summary, /during its grace period/);
  assert.doesNotMatch(r.summary, /June|July|January/);
});
test('Nebraska does not promise a grace period or invent a January start', () => {
  const r = evaluate({ ...base, state: 'NE' }, states);
  assert.equal(r.code, 'at_risk');
  assert.match(r.summary, /Nebraska says it won’t use the grace period/);
  assert.match(r.summary, /application or renewal/);
  assert.doesNotMatch(r.summary, /January/);
});
test('unannounced or undecided states have unconfirmed timing', () => {
  for (const holdHarmless of ['not_announced', 'undecided']) {
    const r = evaluate(base, [{ code: base.state, name: 'Example', coverage: 'expansion', holdHarmless }]);
    assert.equal(r.code, 'timing_unknown');
    assert.match(r.title, /isn’t confirmed/);
    assert.match(r.summary, /Checking.*denying or ending coverage are separate/);
    assert.doesNotMatch(r.summary, /January|June|July/);
  }
});
test('waiver state adds caveat', () => {
  const r = evaluate({ ...base, state: 'WI' }, states);
  assert.equal(r.code, 'protected');
  assert.equal(r.caveats.length, 1);
});
test('state data has 51 jurisdictions and 44 covered', () => {
  assert.equal(states.length, 51);
  assert.equal(states.filter((s) => s.coverage !== 'none').length, 44);
  assert.equal(states.filter((s) => s.coverage === 'none').length, 7);
  assert.equal(states.filter((s) => s.holdHarmless === 'yes').length, 31);
  assert.equal(states.filter((s) => s.holdHarmless === 'no').length, 12);
  assert.equal(states.filter((s) => s.holdHarmless === 'delayed').length, 1);
  assert.ok(states.filter((s) => s.holdHarmless === 'yes').every(s => s.protectedThrough === '2027-06-30'));
  for (const code of ['OH', 'WV', 'VA']) assert.equal(evaluate({...base, state: code}, states).code, 'protected');
});
test('daysUntil counts calendar days', () => {
  assert.equal(daysUntil('2026-12-11', new Date(2026, 10, 22, 23, 0)), 19);
  assert.equal(daysUntil('2027-01-01', new Date(2026, 11, 31, 1, 0)), 1);
  assert.equal(daysUntil('2027-01-01', new Date(2026, 11, 18, 10, 0)), 14);
  assert.equal(daysUntil('2026-12-11', new Date(2026, 11, 12)), -1);
});

test('Alaska delay includes June 30 and ends before July 1', () => {
  const a = { ...base, state: 'AK' };
  for (const day of ['2026-12-22', '2027-06-30']) {
    const r = evaluate(a, states, day);
    assert.equal(r.code, 'protected');
    assert.match(r.summary, /do not need to meet or report.*June 30, 2027/);
  }
  assert.equal(evaluate(a, states, '2027-07-01').code, 'timing_unknown');
  assert.equal(evaluate({ ...a, age: '65plus' }, states, '2027-01-01').code, 'not_applicable');
});
test('grace period expires on the viewer’s local date', () => {
  const a = { ...base, state: 'NY' };
  assert.equal(evaluate(a, states, '2027-06-30').code, 'protected');
  assert.equal(evaluate(a, states, '2027-07-01').code, 'timing_unknown');
  assert.equal(daysUntil('2027-01-01', new Date(2026, 11, 22)), 10);
});
