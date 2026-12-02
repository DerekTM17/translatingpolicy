import data from '../src/data/wages.json' with { type: 'json' };
import sources from '../src/data/sources.json' with { type: 'json' };

const errs = [];
const ids = new Set(sources.map((s) => s.id));
const codes = new Set();
for (const s of data.states) {
  if (codes.has(s.code)) errs.push(`duplicate ${s.code}`);
  codes.add(s.code);
  if (s.state2026 !== null && !(s.state2026 > 0 && s.state2026 < 30)) errs.push(`${s.code}: odd 2026 rate`);
  if (s.state2027 !== null && s.state2026 !== null && s.state2027 < s.state2026) errs.push(`${s.code}: 2027 below 2026`);
  if (!['verified', 'secondary', 'none'].includes(s.jan2027)) errs.push(`${s.code}: bad status`);
  if (s.jan2027 !== 'none' && s.state2027 === s.state2026) errs.push(`${s.code}: marked as rising but unchanged`);
  if (!ids.has(s.source2027)) errs.push(`${s.code}: unknown source ${s.source2027}`);
}
if (codes.size !== 51) errs.push(`expected 51 jurisdictions, got ${codes.size}`);
for (const s of sources) if (!/^https:\/\//.test(s.url)) errs.push(`source ${s.id} needs https url`);
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
console.log(`data ok: ${codes.size} jurisdictions, ${sources.length} sources`);
