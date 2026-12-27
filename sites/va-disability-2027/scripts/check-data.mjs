// Guards rates.json before every build: https sources, every rating present in both years, rates went up, no dashes (house style).
import { readFileSync } from 'node:fs';
const raw = readFileSync(new URL('../src/data/rates.json', import.meta.url), 'utf8');
const d = JSON.parse(raw);
const errors = [];
if (/[–—]/.test(raw)) errors.push('rates.json contains an en dash or em dash');
for (const k of ['current', 'previous']) if (!d.source?.[k]?.url?.startsWith('https://')) errors.push(`source.${k}.url must be https`);
const keys = ['alone', 'spouse', 'child', 'spouseChild', 'addChild', 'addSchool', 'spouseAA'];
for (const r of ['10', '20']) if (!(d.years['2027'].low[r] > d.years['2026'].low[r])) errors.push(`low ${r} did not rise`);
for (const r of ['30', '40', '50', '60', '70', '80', '90', '100']) {
  for (const k of keys) {
    const a = d.years['2026'].base[r]?.[k];
    const b = d.years['2027'].base[r]?.[k];
    if (!(a > 0) || !(b > 0)) errors.push(`${r}.${k} missing`);
    else if (b < a) errors.push(`${r}.${k} went down`);
  }
}
if (errors.length) { console.error('Data check failed:\n' + errors.map((e) => '  - ' + e).join('\n')); process.exit(1); }
console.log('Data check passed.');
