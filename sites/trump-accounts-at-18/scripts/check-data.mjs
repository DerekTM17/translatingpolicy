import rules from '../src/data/rules.json' with { type: 'json' };
import sources from '../src/data/sources.json' with { type: 'json' };

const errs = [];
const ids = new Set(sources.map((s) => s.id));
const walk = (o, path = '') => {
  if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) {
    if (k === 'source' && !ids.has(v)) errs.push(`${path}${k}: unknown source ${v}`);
    walk(v, `${path}${k}.`);
  }
};
walk(rules);
if (rules.employerLimit.amount > rules.annualLimit.amount) errs.push('employer limit above annual limit');
if (rules.seed.bornFrom > rules.seed.bornThrough) errs.push('seed years reversed');
for (const s of rules.returnScenarios) if (!(s.rate >= 0 && s.rate < 0.15)) errs.push(`odd rate ${s.id}`);
for (const s of sources) if (!/^https:\/\//.test(s.url)) errs.push(`source ${s.id} needs https url`);
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
console.log(`data ok: ${rules.returnScenarios.length} scenarios, ${sources.length} sources`);
