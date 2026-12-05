import data from '../src/data/prices.json' with { type: 'json' };
import sources from '../src/data/sources.json' with { type: 'json' };

const errs = [];
const codes = new Set();
for (const s of data.states) {
  if (codes.has(s.code)) errs.push(`duplicate ${s.code}`);
  codes.add(s.code);
  if (!(s.sep2026 > 5 && s.sep2026 < 80)) errs.push(`${s.code}: odd price ${s.sep2026}`);
  if (!(s.yoyPct > -50 && s.yoyPct < 100)) errs.push(`${s.code}: odd change ${s.yoyPct}`);
  if (s.sep2025 != null && Math.abs(s.sep2026 / (1 + s.yoyPct / 100) - s.sep2025) > 0.1) errs.push(`${s.code}: year-ago price and change disagree`);
  if (!['published', 'derived'].includes(s.sep2025Basis)) errs.push(`${s.code}: bad basis`);
}
if (codes.size !== 51) errs.push(`expected 51 jurisdictions, got ${codes.size}`);
const { res2025, res2026, res2027 } = data.steo;
if (!(res2025 < res2026 && res2026 < res2027)) errs.push('STEO series not rising as published');
for (const s of sources) if (!/^https:\/\//.test(s.url)) errs.push(`source ${s.id} needs https url`);
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
console.log(`data ok: ${codes.size} jurisdictions, ${sources.length} sources`);
