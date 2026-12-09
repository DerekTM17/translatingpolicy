// Fails the build if a price, a source or a category is missing or out of range.
import { readFileSync } from 'node:fs';
const d = JSON.parse(readFileSync(new URL('../src/data/prices.json', import.meta.url)));
const bad = [];
const need = (c, msg) => { if (!c) bad.push(msg); };
need(/^\d{4}-\d{2}-\d{2}$/.test(d.checked), 'checked date');
need(/^\d{4}-\d{2}-\d{2}$/.test(d.nextRelease.date), 'next release date');
for (const k of ['priceSource', 'changeSource', 'nextRelease']) need(d[k].url?.startsWith('https://'), `${k} url`);
const ids = new Set();
for (const it of d.items) {
  need(!ids.has(it.id), `duplicate ${it.id}`); ids.add(it.id);
  need(it.oct2026 > 0 && it.oct2026 < 50, `${it.id} price`);
  need(it.sep2026 > 0 && Math.abs(it.oct2026 / it.sep2026 - 1) < 0.3, `${it.id} month change out of range`);
  need(d.categories[it.cat], `${it.id} category`);
  need(Number.isInteger(it.qty) && it.qty >= 0, `${it.id} qty`);
}
for (const [k, c] of Object.entries(d.categories)) need(c.change === null || Math.abs(c.change) < 50, `${k} change`);
if (bad.length) { console.error('check-data failed:', bad.join('; ')); process.exit(1); }
console.log('check-data ok');
