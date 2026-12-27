import benefit from '../src/data/benefit.json' with { type: 'json' };
import drugs from '../src/data/drugs.json' with { type: 'json' };
import sources from '../src/data/sources.json' with { type: 'json' };

const errs = [];
for (const [y, p] of Object.entries(benefit.years)) {
  for (const k of ['deductible', 'outOfPocketCap', 'coinsurance']) if (typeof p[k] !== 'number') errs.push(`${y}.${k} missing`);
  if (p.deductible >= p.outOfPocketCap) errs.push(`${y}: deductible must be below cap`);
}
for (const d of drugs.drugs) {
  if (!(d.negotiated > 0 && d.list > d.negotiated)) errs.push(`bad prices for ${d.name}`);
}
for (const s of sources) if (!/^https:\/\//.test(s.url)) errs.push(`source ${s.id} needs https url`);
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
console.log(`data ok: ${Object.keys(benefit.years).length} benefit years, ${drugs.drugs.length} drugs, ${sources.length} sources`);
