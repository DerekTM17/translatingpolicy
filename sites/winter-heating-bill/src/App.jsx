import { useMemo, useState } from 'react';
import data from './data/heating.json';
import { billFor, daysUntil, fmtDate, fmtPct, fmtUsd, monthlyFor, regionForState } from './lib.js';
import { FuelCompare, LiheapBars, MonthBars } from './Charts.jsx';

const STATES = Object.values(data.stateRegion).flat().sort();
const src = Object.fromEntries(data.sources.map((s) => [s.id, s]));
const Cite = ({ id }) => <a href={src[id].url} target="_blank" rel="noreferrer" className="text-xs font-mono">[{src[id].kind === 'primary' ? 'source' : 'report'}]</a>;

export default function App() {
  const [st, setSt] = useState('NY');
  const [fuel, setFuel] = useState('oil');
  const region = regionForState(data, st);
  const bill = billFor(data, region, fuel);
  const fuelLabel = data.fuels.find((f) => f.id === fuel).label;
  const rows = useMemo(() => data.fuels.map((f) => ({ id: f.id, label: f.label, ...billFor(data, region, f.id) })), [region]);
  const L = data.liheap;
  const days = daysUntil(L.deadline);
  const up = bill.delta > 0;

  return (
    <main className="max-w-3xl mx-auto px-4 py-10 space-y-10">
      <header className="space-y-3">
        <p className="font-mono text-xs tracking-widest ink-dim">TRANSLATING.POLICY / WINTER {data.winter}</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold leading-tight">Heating oil homes pay about 21% more this winter. Gas homes pay less.</h1>
        <p className="ink-dim">The government's energy forecasters expect very different winters depending on how you heat. Pick your state and fuel. Then see where heating aid stands in Congress before the Dec 11 funding deadline.</p>
      </header>

      <section className="panel p-5 space-y-5" aria-labelledby="pick">
        <h2 id="pick" className="font-display text-xl font-semibold">Your winter bill</h2>
        <div className="flex flex-wrap gap-3 items-center">
          <label className="text-sm ink-dim" htmlFor="st">State</label>
          <select id="st" value={st} onChange={(e) => setSt(e.target.value)}>
            {STATES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <span className="text-sm ink-dim">({region})</span>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="How you heat">
          {data.fuels.map((f) => (
            <button key={f.id} className="chip" aria-pressed={fuel === f.id} onClick={() => setFuel(f.id)}>{f.label}</button>
          ))}
        </div>
        <div className="border-t rule pt-4">
          <p className="text-sm ink-dim">Expected spending to heat a typical {fuelLabel.toLowerCase()} home, November through March</p>
          <p className="font-display text-5xl font-bold" style={{ color: up ? 'var(--c-heat)' : 'var(--glow)' }}>{fmtUsd(bill.value)}</p>
          <p className="mt-1">
            {fmtPct(bill.pct)} vs last winter, about <strong>{fmtUsd(Math.abs(bill.delta))} {up ? 'more' : 'less'}</strong> for the season.
          </p>
          {bill.scope === 'us' && (
            <p className="text-sm ink-dim mt-1">EIA does not publish a {region} figure for {fuelLabel.toLowerCase()}, so this is the U.S. average.</p>
          )}
          {fuel === 'oil' && <p className="text-sm ink-dim mt-2">{data.eiaCause} <Cite id={data.eiaCauseSource} /></p>}
        </div>
      </section>

      <section className="space-y-3" aria-labelledby="cmp">
        <h2 id="cmp" className="font-display text-xl font-semibold">Every fuel in the {region}</h2>
        <p className="text-sm ink-dim">Thin grey bar: last winter, estimated from EIA's rounded percent change. Thick bar: this winter. Orange costs more, blue costs less. * U.S. average where EIA gives no regional number.</p>
        <FuelCompare rows={rows} selected={fuel} />
      </section>

      <section className="space-y-3" aria-labelledby="mo">
        <h2 id="mo" className="font-display text-xl font-semibold">When the bills land: {fuelLabel.toLowerCase()}, U.S. average by month</h2>
        <MonthBars data={monthlyFor(data, fuel)} />
        <p className="text-xs ink-dim">EIA publishes monthly figures for the U.S. only. <Cite id={data.expenditureSource} /></p>
      </section>

      <section className="panel p-5 space-y-4" aria-labelledby="aid">
        <h2 id="aid" className="font-display text-xl font-semibold">Heating aid: {days > 0 ? `${days} days to the Dec 11 deadline` : days === 0 ? 'the Dec 11 deadline is today' : 'the Dec 11 deadline has passed'}</h2>
        <p>The Low Income Home Energy Assistance Program (LIHEAP) helps {L.householdsServedQualifier} {L.householdsServedMillions} million households pay heating and cooling bills. <Cite id={L.householdsServedSource} /></p>
        <p>HHS released <strong>${L.releasedBillions} billion</strong> on {fmtDate(L.releasedDate)}, {L.releasedShare * 100}% of the full-year amount the stopgap allows. {L.releasedNote} <Cite id={L.releasedSource} /></p>
        <p>What comes next depends on Congress. The White House asked for zero. The House and Senate bills keep the program near last year's level, and the Senate draft adds $1 billion in emergency money (orange). Congress looks more likely to pass another stopgap in December than full-year bills. <Cite id={L.deadlineSource} /></p>
        <LiheapBars positions={L.positions} />
        <ul className="text-xs ink-dim space-y-1">
          {L.positions.map((p) => <li key={p.who}>{p.who}: {p.status}. <Cite id={p.source} /></li>)}
        </ul>
        <p className="text-xs ink-dim">Aid status as of {fmtDate(L.asOf)}.</p>
      </section>

      <section className="space-y-2 text-sm ink-dim" aria-labelledby="how">
        <h2 id="how" className="font-display text-lg font-semibold" style={{ color: 'var(--ink)' }}>How this works</h2>
        <p>Bills are EIA's base-case forecast for the average household heating mainly with each fuel, published {fmtDate(data.asOf)}. Your home will differ with its size, insulation, thermostat and weather. States map to the four Census regions EIA reports. Last winter's numbers are back-calculated from EIA's rounded percent changes, so treat them as approximate.</p>
        <ul className="space-y-1">
          {data.sources.map((s) => <li key={s.id}><a href={s.url} target="_blank" rel="noreferrer">{s.name}</a> ({s.kind})</li>)}
        </ul>
      </section>
    </main>
  );
}
