// Guards the hand-entered BLS data before every build. Fails on em or en dashes (house style).
import { readFileSync } from 'node:fs';

const raw = readFileSync(new URL('../src/data/jobs.json', import.meta.url), 'utf8');
const d = JSON.parse(raw);
const errors = [];
if (/[\u2013\u2014]/.test(raw)) errors.push('jobs.json contains an en dash or em dash');
const months = d.release.months;
for (const i of d.industries) {
  for (const m of months) if (typeof i.jobs[m] !== 'number') errors.push(`${i.id}: missing jobs for ${m}`);
  if (i.wageId && !d.wages[i.wageId]) errors.push(`${i.id}: wage row ${i.wageId} not found`);
}
for (const [k, w] of Object.entries(d.wages)) {
  for (const m of months) if (typeof w.hourly[m] !== 'number') errors.push(`wage ${k}: missing ${m}`);
}
for (const s of d.sources) if (!s.url.startsWith('https://')) errors.push(`source not https: ${s.label}`);
if (errors.length) {
  console.error('Data check failed:\n' + errors.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
}
console.log(`Data check passed: ${d.industries.length} industries, ${Object.keys(d.wages).length} wage rows.`);
