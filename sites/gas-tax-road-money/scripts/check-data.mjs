// Fails the build if the data file is missing a source, a row, or no longer adds up to FHWA's total.
import { readFileSync } from 'node:fs';
const d = JSON.parse(readFileSync(new URL('../src/data/roads.json', import.meta.url)));
const bad = [];
const need = (cond, msg) => { if (!cond) bad.push(msg); };
need(/^\d{4}-\d{2}-\d{2}$/.test(d.checked), 'checked date');
need(d.fuelTax.gasolineCents === 18.4 && d.fuelTax.dieselCents === 24.4, 'federal fuel tax rates changed: confirm with FHWA and update tests');
need(d.states.length === 51, `expected 51 rows (50 states + DC), got ${d.states.length}`);
need(new Set(d.states.map((s) => s.name)).size === d.states.length, 'duplicate state names');
need(d.states.every((s) => Number.isInteger(s.extension) && s.extension > 0), 'every state amount must be a positive whole dollar');
const sum = d.states.reduce((s, x) => s + x.extension, 0);
need(sum === d.extension.apportionedTotal, `state rows sum ${sum} != FHWA apportioned total ${d.extension.apportionedTotal}`);
need(Math.abs((d.extension.authorizedTotal * 365) / d.extension.days - d.extension.annualizedTotal) < 1, 'annualized total check');
for (const u of [d.fuelTax.url, d.fuelTax.stateAvgUrl, d.extension.url, d.extension.xlsxUrl, d.trustFund.url]) need(u?.startsWith('https://'), `source url ${u}`);
if (bad.length) { console.error('check-data failed:', bad.join('; ')); process.exit(1); }
console.log('check-data ok');
