// Fails the build if the data file is missing a source or a figure is out of range.
import { readFileSync } from 'node:fs';
const r = JSON.parse(readFileSync(new URL('../src/data/rates.json', import.meta.url)));
const bad = [];
const need = (cond, msg) => { if (!cond) bad.push(msg); };
need(/^\d{4}-\d{2}-\d{2}$/.test(r.checked), 'checked date');
need(r.fedFunds.upper > r.fedFunds.lower, 'fed funds range');
need(Math.abs(r.prime.value - (r.fedFunds.upper + 3)) < 1e-9, 'prime should equal top of range plus 3');
need(r.creditCard.assessedInterest > 5 && r.creditCard.assessedInterest < 40, 'card rate range');
for (const k of ['meeting', 'prime', 'effectiveFedFunds', 'creditCard', 'minutesSignal']) need(r[k].url?.startsWith('https://'), `${k} source url`);
need(r.fedFunds.urls.every((u) => u.startsWith('https://')), 'fed funds urls');
if (bad.length) { console.error('check-data failed:', bad.join('; ')); process.exit(1); }
console.log('check-data ok');
