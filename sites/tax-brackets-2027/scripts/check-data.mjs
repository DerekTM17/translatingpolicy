import data from '../src/data/tax.json' with { type: 'json' };
import sources from '../src/data/sources.json' with { type: 'json' };

const errs = [];
const ids = new Set(sources.map((s) => s.id));
for (const [y, p] of Object.entries(data.years)) {
  if (!ids.has(p.source)) errs.push(`${y}: unknown source ${p.source}`);
  for (const st of Object.keys(data.statuses)) {
    const u = p.upperBounds[st];
    if (!u || u.length !== data.rates.length - 1) errs.push(`${y}.${st}: need ${data.rates.length - 1} bracket tops`);
    else if (u.some((v, i) => i > 0 && v <= u[i - 1])) errs.push(`${y}.${st}: bracket tops must rise`);
    if (!(p.standardDeduction[st] > 0)) errs.push(`${y}.${st}: standard deduction missing`);
  }
}
for (const st of Object.keys(data.statuses)) {
  if (data.years['2027'].standardDeduction[st] <= data.years['2026'].standardDeduction[st]) errs.push(`${st}: 2027 deduction should exceed 2026`);
}
for (const s of sources) if (!/^https:\/\//.test(s.url)) errs.push(`source ${s.id} needs https url`);
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
console.log(`data ok: ${Object.keys(data.years).length} tax years, ${Object.keys(data.statuses).length} filing statuses, ${sources.length} sources`);
