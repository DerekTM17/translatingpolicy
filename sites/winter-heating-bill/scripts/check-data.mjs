// Fails the build if the data file is internally inconsistent.
import { readFileSync } from 'node:fs';

const text = readFileSync(new URL('../src/data/heating.json', import.meta.url), 'utf8');
const d = JSON.parse(text);
const errs = [];
const ids = new Set(d.sources.map((s) => s.id));
const need = (id, where) => { if (!ids.has(id)) errs.push(`${where}: unknown source ${id}`); };

need(d.expenditureSource, 'expenditure');
need(d.eiaCauseSource, 'eiaCause');
need(d.stateRegionSource, 'stateRegion');
need(d.liheap.releasedSource, 'liheap.released');
need(d.liheap.deadlineSource, 'liheap.deadline');
need(d.liheap.householdsServedSource, 'liheap.households');
for (const p of d.liheap.positions) need(p.source, `liheap ${p.who}`);

const states = Object.values(d.stateRegion).flat();
if (states.length !== 51) errs.push(`expected 50 states plus DC, got ${states.length}`);
if (new Set(states).size !== states.length) errs.push('a state is listed in two regions');

for (const f of d.fuels) {
  const e = d.expenditure[f.id];
  if (!e || !e.US) errs.push(`fuel ${f.id} missing U.S. expenditure`);
  const m = d.usMonthly[f.id];
  if (!m || m.length !== d.months.length) { errs.push(`fuel ${f.id} monthly length`); continue; }
  const sum = m.reduce((a, b) => a + b, 0);
  // EIA rounds each month; the season total should match within a few dollars.
  if (Math.abs(sum - e.US[0]) > 3) errs.push(`fuel ${f.id} monthly sum ${sum} vs total ${e.US[0]}`);
  for (const r of Object.keys(e)) if (r !== 'US' && !d.regions.includes(r)) errs.push(`fuel ${f.id} unknown region ${r}`);
}
for (const s of d.sources) if (!/^https:\/\//.test(s.url)) errs.push(`source ${s.id} url not https`);
if (/[\u2013\u2014]/.test(text)) errs.push('data contains an en or em dash');

if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
console.log(`check-data: ok (${d.fuels.length} fuels, ${states.length} states, ${d.sources.length} sources)`);
