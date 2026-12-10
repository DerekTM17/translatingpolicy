// Guards limits.json before every build: https source, positive numbers, no dashes (house style).
import { readFileSync } from 'node:fs';
const raw = readFileSync(new URL('../src/data/limits.json', import.meta.url), 'utf8');
const d = JSON.parse(raw);
const errors = [];
if (/[–—]/.test(raw)) errors.push('limits.json contains an en dash or em dash');
if (!d.source?.url?.startsWith('https://')) errors.push('source url must be https');
for (const k of ['base', 'catchUp50', 'catchUp60to63']) if (!(d.workplace[k]['2027'] > 0)) errors.push(`workplace.${k}.2027 missing`);
for (const s of ['single', 'hoh', 'mfj', 'mfs']) {
  const [lo, hi] = d.rothIraPhaseOut2027[s] || [];
  if (!(hi > lo)) errors.push(`rothIraPhaseOut2027.${s} bad range`);
  if (!(d.saversCreditIncomeLimit2027[s] > 0)) errors.push(`saversCreditIncomeLimit2027.${s} missing`);
}
if (errors.length) { console.error('Data check failed:\n' + errors.map((e) => '  - ' + e).join('\n')); process.exit(1); }
console.log('Data check passed.');
