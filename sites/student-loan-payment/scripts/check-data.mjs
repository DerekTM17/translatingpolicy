import { readFileSync } from 'node:fs';
const r = JSON.parse(readFileSync(new URL('../src/data/rules.json', import.meta.url)));
const fail = (m) => { console.error('check-data: ' + m); process.exit(1); };
let prev = 0;
for (const b of r.rap.brackets) { if (b.pct <= prev) fail('RAP percentages must rise'); prev = b.pct; }
if (r.rap.brackets.at(-1).upTo !== null) fail('last RAP bracket must be open ended');
for (const k of ['contiguous', 'alaska', 'hawaii']) if (!(r.poverty2026[k]?.first > 0)) fail('missing poverty ' + k);
if (r.ibr.pct2014 !== 0.1 || r.ibr.pctPre2014 !== 0.15) fail('IBR percentages changed; review copy');
console.log('check-data: ok');
