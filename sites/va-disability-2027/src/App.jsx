import { useState } from 'react';
import rates from './data/rates.json';
import RaiseChart from './components/RaiseChart.jsx';
import { RATINGS, combinedRating, compare, usd } from './lib.js';

export default function App() {
  const [rating, setRating] = useState(70);
  const [spouse, setSpouse] = useState(false);
  const [kids, setKids] = useState(0);
  const [school, setSchool] = useState(0);
  const [spouseAA, setSpouseAA] = useState(false);
  const [parts, setParts] = useState('50, 30');

  const household = { rating, spouse, kids: Number(kids) || 0, school: Number(school) || 0, spouseAA };
  const c = compare(rates, household);
  const combo = combinedRating(parts.split(/[\s,]+/).filter(Boolean));
  const dependentsIgnored = rating < 30 && (spouse || kids > 0 || school > 0);
  const onlySchool = rating >= 30 && Number(kids) === 0 && Number(school) > 0;

  return (
    <main className="mx-auto max-w-4xl px-4 pb-16">
      <header className="pt-14 pb-8">
        <p className="lbl">translating.policy / va disability</p>
        <h1 className="display text-4xl md:text-5xl font-bold leading-tight mt-3">
          Your VA disability check went up <span className="accent">3.6%</span>
        </h1>
        <p className="dim text-lg mt-4 max-w-2xl">
          New VA compensation rates took effect December 1, 2026. A veteran rated 100% with no dependents now gets
          $4,080.37 a month, up $141.79, or $1,701.48 more a year. VA pays after each month ends, so the first payment at the new
          rate is the one for December, which arrives at the start of January. Pick your rating and family to see yours.
        </p>
      </header>

      <section className="panel p-5 grid gap-4 md:grid-cols-3" aria-label="Your rating and family">
        <label className="grid gap-1"><span className="lbl">Combined rating</span>
          <select className="field" value={rating} onChange={(e) => setRating(Number(e.target.value))}>
            {RATINGS.map((r) => <option key={r} value={r}>{r}%</option>)}
          </select></label>
        <label className="grid gap-1"><span className="lbl">Children under 18</span>
          <input className="field" type="number" min="0" max="12" value={kids} onChange={(e) => setKids(Math.max(0, Number(e.target.value)))} /></label>
        <label className="grid gap-1"><span className="lbl">Children 18 to 23 in school</span>
          <input className="field" type="number" min="0" max="12" value={school} onChange={(e) => setSchool(Math.max(0, Number(e.target.value)))} /></label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={spouse} onChange={(e) => setSpouse(e.target.checked)} /> <span>Married</span></label>
        <label className="flex items-center gap-2 md:col-span-2"><input type="checkbox" disabled={!spouse} checked={spouse && spouseAA} onChange={(e) => setSpouseAA(e.target.checked)} /> <span className={spouse ? '' : 'dim'}>Spouse gets Aid and Attendance</span></label>
      </section>

      <section className="panel p-5 mt-4" aria-live="polite">
        <p className="lbl">Your monthly payment</p>
        <p className="display text-3xl mt-2"><span className="accent">{usd(c.now)}</span> <span className="dim text-base">a month from December 1, 2026</span></p>
        <p className="mt-2">Last year's rate: {usd(c.before)}. That is <strong className="accent">{usd(c.monthly)} more a month</strong>, {usd(c.yearly)} more a year ({c.pct}%).</p>
        {dependentsIgnored && <p className="dim text-sm mt-2">At 10% and 20%, VA pays the same amount whether or not you have dependents.</p>}
        {onlySchool && <p className="dim text-sm mt-2">When your only children are in school, this page counts the first one in VA's "with 1 child" rate. VA's own math may differ slightly; check your award letter.</p>}
        <div className="mt-5"><p className="lbl mb-2">Monthly raise at every rating, same family</p><RaiseChart rates={rates} household={household} /></div>
      </section>

      <section className="panel p-5 mt-4">
        <p className="lbl">Don't know your combined rating?</p>
        <p className="mt-2 dim">VA does not add ratings. It applies each one to the part of you the earlier ones left, then rounds to the nearest 10. Type each rating, separated by commas.</p>
        <div className="grid gap-3 md:grid-cols-3 mt-3 items-end">
          <label className="grid gap-1 md:col-span-2"><span className="lbl">Your separate ratings</span>
            <input className="field" value={parts} onChange={(e) => setParts(e.target.value)} /></label>
          <button className="field" style={{ cursor: 'pointer' }} onClick={() => setRating(Math.max(10, combo.rounded))} disabled={combo.rounded < 10}>Use {combo.rounded}%</button>
        </div>
        <p className="mt-3">Combined: <strong className="accent">{combo.exact}%</strong>, which VA rounds to <strong className="accent">{combo.rounded}%</strong>. <span className="dim">This skips the bilateral factor for both arms or both legs, so treat it as an estimate.</span></p>
      </section>

      <section className="mt-8 dim text-sm">
        <p className="lbl">How this works</p>
        <p className="mt-2">Rates are VA's basic monthly rates as published on VA.gov: the current table effective {rates.source.current.effective} and the past table effective {rates.source.previous.effective}. The {rates.source.cola}% raise matches the Social Security cost of living adjustment, which by law sets the VA raise. This page does not cover dependent parents, special monthly compensation, combat related or concurrent retirement pay, or offsets. The combined rating follows the whole person method in 38 CFR 4.25, without the bilateral factor.</p>
        <p className="mt-2">Sources: <a className="src" href={rates.source.current.url}>{rates.source.current.title}</a>; <a className="src" href={rates.source.previous.url}>{rates.source.previous.title}</a>. Checked {rates.source.checked}.</p>
      </section>
    </main>
  );
}
