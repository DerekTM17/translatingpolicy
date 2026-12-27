// Fails the build if the data file is missing a source or a figure is out of range.
import { readFileSync } from 'node:fs';
const r = JSON.parse(readFileSync(new URL('../src/data/rates.json', import.meta.url)));
const bad = [];
const need = (cond, msg) => { if (!cond) bad.push(msg); };
need(/^\d{4}-\d{2}-\d{2}$/.test(r.checked), 'checked date');
need(/^\d{4}-\d{2}-\d{2}$/.test(r.pmms.weekOf), 'survey week');
for (const t of ['thirty', 'fifteen']) for (const k of ['now', 'lastWeek', 'yearAgo']) need(r.pmms[t][k] > 1 && r.pmms[t][k] < 15, `${t}.${k} range`);
need(r.pmms.url?.startsWith('https://'), 'pmms url');
need(r.fed.url?.startsWith('https://'), 'fed url');
need(r.loanLimits.ceiling2027 > r.loanLimits.baseline2027, 'limit ordering');
need(r.loanLimits.countyListUrl?.startsWith('https://'), 'county list url');
if (bad.length) { console.error('check-data failed:', bad.join('; ')); process.exit(1); }
console.log('check-data ok');
