import { useMemo, useState } from 'react';
import data from './data/prices.json';
import sources from './data/sources.json';
import PriceChart from './components/PriceChart.jsx';
import { compare, extremes, usd, cents, pct } from './lib/bill.js';

const USES = [500, 900, 1500];

export default function App() {
  const [code, setCode] = useState('VA');
  const [kwh, setKwh] = useState(900);
  const [mode, setMode] = useState('price');
  const st = data.states.find((s) => s.code === code);
  const c = useMemo(() => compare(st, kwh, data.us, data.steo), [st, kwh]);
  const e = extremes(data.states);
  const up = c.yearDiff > 0;

  return (
    <>
      <nav className="nav"><div className="wrap">
        <a className="brand" href="https://translatingpolicy.com">translating<span>.</span>policy</a>
        <span className="here">Your power bill</span>
      </div></nav>

      <main className="wrap">
        <header className="hero">
          <p className="eyebrow">Electricity prices, {data.month}</p>
          <h1>The national average barely moved. <em>Your state may not have.</em></h1>
          <p className="lede">
            Homes paid {cents(data.us.sep2026)} per kilowatt hour on average, up just {pct(data.us.yoyPct)} in a year. But {e.rising} of 51
            jurisdictions went up, and some jumped: {e.biggestRise.map((s) => `${s.name} ${pct(s.yoyPct)}`).join(', ')}.
            Price per kilowatt hour in {e.high.name} is more than three times the cheapest states.
          </p>
          <div className="tiles">
            <div className="tile"><span className="k">U.S. home average, {data.month}</span><span className="n">{cents(data.us.sep2026)}<small>per kWh</small></span></div>
            <div className="tile"><span className="k">Biggest one-year jump</span><span className="n">{pct(e.biggestRise[0].yoyPct)}<small>{e.biggestRise[0].name}</small></span></div>
          </div>
        </header>

        <section className="panel">
          <h2>What it means for your bill</h2>
          <p className="dim">Pick your state and how many kilowatt hours you use a month. Your bill shows this number; try the presets if you don't have it handy.</p>
          <div className="controls">
            <label className="field"><span>State</span>
              <select value={code} onChange={(ev) => setCode(ev.target.value)}>
                {[...data.states].sort((a, b) => a.name.localeCompare(b.name)).map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}
              </select>
            </label>
            <div className="presets" role="group" aria-label="Monthly use">
              {USES.map((u) => (
                <button key={u} className={kwh === u ? 'on' : ''} onClick={() => setKwh(u)}>{u.toLocaleString()}<b>kWh</b></button>
              ))}
            </div>
            <label className="field"><span>kWh a month</span>
              <input type="number" min="50" max="5000" step="10" value={kwh} onChange={(ev) => setKwh(Math.min(5000, Math.max(50, Number(ev.target.value) || 50)))} />
            </label>
          </div>

          <p className="say">
            In {st.name}, {kwh.toLocaleString()} kWh a month costs about <b className="accent">{usd(c.m26)}</b> at September's price.
            {' '}That is {up ? <b className="upc">{usd(Math.abs(c.yearDiff))} more</b> : <b className="downc">{usd(Math.abs(c.yearDiff))} less</b>} over a year than at last September's price.
          </p>
          <div className="results">
            <div className="stat"><span className="k">Price now</span><span className="v accent">{cents(c.now)}</span></div>
            <div className="stat"><span className="k">A year ago</span><span className="v">{cents(c.ago)}</span></div>
            <div className="stat"><span className="k">Monthly change</span><span className={'v ' + (up ? 'upc' : 'downc')}>{c.monthDiff >= 0 ? '+' : '-'}{usd(Math.abs(c.monthDiff), 2)}</span></div>
            <div className="stat"><span className="k">Vs U.S. average, a year</span><span className="v">{c.vsUSYear >= 0 ? '+' : '-'}{usd(Math.abs(c.vsUSYear))}</span></div>
          </div>
          <p className="note">
            Estimate only: kWh times your state's average residential price. The average spreads fixed charges and taxes across every kWh sold,
            so your utility's actual bill can differ. {st.sep2025Basis === 'derived' ? 'The year-ago price here is worked out from the published one-year change.' : ''}
            {' '}Looking ahead, EIA forecasts the national home price at {data.steo.res2027}{'¢'} in 2027, up from {data.steo.res2026}{'¢'} this year. If {st.name} rose the same share, this use would cost about {usd(c.next12Extra)} more over the next year. That is an illustration, not a forecast for your state.
          </p>
        </section>

        <section className="panel">
          <h2>Every state, {data.month}</h2>
          <p className="dim">
            Why do prices differ so much? Fuel mix, how much new power lines and plants cost, state policy, and fast-growing demand from big users
            like data centers all feed into rates. Congress just sent the President a permitting overhaul (BAAJA, cleared Dec 1, House vote 249 to 176)
            meant to speed up power lines and plants; whether it lowers bills will take years to show up here.
          </p>
          <div className="sorter" role="group" aria-label="Chart view">
            <button className={mode === 'price' ? 'on' : ''} onClick={() => setMode('price')}>Price now</button>
            <button className={mode === 'change' ? 'on' : ''} onClick={() => setMode('change')}>Change in a year</button>
          </div>
          <PriceChart states={data.states} us={data.us} mode={mode} selected={code} onPick={setCode} />
        </section>

        <section className="panel">
          <h2>Sources and method</h2>
          <ul className="sources">
            {sources.map((s) => <li key={s.id}><a href={s.url} target="_blank" rel="noreferrer">{s.label}</a>. <span className="dim-inline">{s.used}.</span></li>)}
          </ul>
          <p className="note">
            Data as of {data.asOf}. State prices are rounded to 0.1 cent and come from a secondary summary of EIA data; they still need a line-by-line check against EIA Table 5.6.A before this page is published.
            Year-ago prices: published for 15 states, otherwise price now divided by (1 + one-year change). Monthly cost = kWh x price. <a href="/power-bill-2026_sources.xlsx">Download the sources workbook</a>.
          </p>
        </section>
      </main>
    </>
  );
}
