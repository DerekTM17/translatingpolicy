import data from '../src/data/deductions.json' with { type: 'json' };
import sources from '../src/data/sources.json' with { type: 'json' };

const errs = [];
const ids = new Set(sources.map((s) => s.id));
const t = data.tax2026;
if (!ids.has(t.source)) errs.push(`tax2026: unknown source ${t.source}`);
for (const st of Object.keys(data.statuses)) {
  const u = t.upperBounds[st];
  if (!u || u.length !== t.rates.length - 1) errs.push(`${st}: need ${t.rates.length - 1} bracket tops`);
  else if (u.some((v, i) => i > 0 && v <= u[i - 1])) errs.push(`${st}: bracket tops must rise`);
  if (!(t.standardDeduction[st] > 0)) errs.push(`${st}: standard deduction missing`);
}
for (const [k, d] of Object.entries(data.deductions)) {
  for (const s of d.sources) if (!ids.has(s)) errs.push(`${k}: unknown source ${s}`);
  if (!(d.cutPer1000 > 0)) errs.push(`${k}: phaseout rate missing`);
  for (const st of Object.keys(data.statuses)) if (!(st in d.phaseStart)) errs.push(`${k}.${st}: phaseout start missing`);
}
for (const s of sources) if (!/^https:\/\//.test(s.url)) errs.push(`source ${s.id} needs https url`);
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
console.log(`data ok: ${Object.keys(data.deductions).length} deductions, ${Object.keys(data.statuses).length} filing statuses, ${sources.length} sources`);
