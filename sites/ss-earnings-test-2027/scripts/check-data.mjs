// Guards limits.json before every build: https sources, positive numbers, no dashes (house style).
import { readFileSync } from 'node:fs';
const raw = readFileSync(new URL('../src/data/limits.json', import.meta.url), 'utf8');
const d = JSON.parse(raw);
const errors = [];
if (/[–—]/.test(raw)) errors.push('limits.json contains an en dash or em dash');
for (const k of ['url', 'rulesUrl', 'fraUrl']) if (!d.source?.[k]?.startsWith('https://')) errors.push(`source.${k} must be https`);
for (const k of ['underFra', 'fraYear']) for (const y of ['2026', '2027']) if (!(d.earningsTest[k][y] > 0)) errors.push(`earningsTest.${k}.${y} missing`);
if (!(d.earningsTest.fraYear['2027'] > d.earningsTest.underFra['2027'])) errors.push('FRA year limit must be higher');
if (!(d.taxMax['2027'] > d.taxMax['2026'])) errors.push('taxMax 2027 should exceed 2026');
if (errors.length) { console.error('Data check failed:\n' + errors.map((e) => '  - ' + e).join('\n')); process.exit(1); }
console.log('Data check passed.');
