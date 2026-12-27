import { useMemo, useState } from 'react';
import data from './data/wages.json';
import sources from './data/sources.json';
import RateChart from './components/RateChart.jsx';
import { compare, counts, federalInTodaysDollars, federalLostPct, usd } from './lib/wage.js';

const FED = data.federal;
const HOURS = [{ h: 20, label: 'Part time' }, { h: 30, label: '30 hrs' }, { h: 40, label: 'Full time' }];
const STATUS = {
  verified: 'Confirmed by the state labor agency or DOL.',
  secondary: 'From a payroll industry roundup (ADP, Nov 9, 2026). Not yet checked against the state agency.',
  none: 'No January 1, 2027 change listed by the U.S. Department of Labor.',
};

export default function App() {
  const [code, setCode] = useState('VA');
  const [hours, setHours] = useState(40);
  const st = data.states.find((s) => s.code === code);
  const c = useMemo(() => compare(st, hours, FED.rate), [st, hours]);
  const fedToday = federalInTodaysDollars(FED);
  const lost = federalLostPct(FED);
  const n = counts(data.states, FED.rate);

  return (
    <>
      <nav className="nav"><div className="wrap">
        <a className="brand" href="https://translatingpolicy.com">translating<span>.</span>policy</a>
        <span className="here">Minimum wage 2027</span>
      </div></nav>

      <main className="wrap">
        <header className="hero">
          <p className="eyebrow">Jan 1, 2027</p>
          <h1>{n.rising} states raise pay. <em>The federal floor stays $7.25.</em></h1>
          <p className="lede">
            Congress last raised the federal minimum wage on July 24, 2009. Prices have risen so much since then that $7.25 buys
            about {Math.round(lost)}% less. In {n.atFederal} states the federal rate is still the one that counts.
          </p>
          <div className="tiles">
            <div className="tile"><span className="k">$7.25 from 2009, in today's dollars</span><span className="n">{usd(fedToday, 2)}</span></div>
            <div className="tile"><span className="k">States at $7.25 in 2027</span><span className="n">{n.atFederal}<small>of 50 + DC</small></span></div>
          </div>
        </header>

        <section className="panel">
          <h2>What changes for you</h2>
          <p className="dim">Pick your state and how many hours you work. This uses the main statewide rate; your city or county may set a higher one.</p>
          <div className="controls">
            <label className="field"><span>State</span>
              <select value={code} onChange={(e) => setCode(e.target.value)}>
                {data.states.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}
              </select>
            </label>
            <div className="presets" role="group" aria-label="Hours per week">
              {HOURS.map((o) => (
                <button key={o.h} className={hours === o.h ? 'on' : ''} onClick={() => setHours(o.h)}>{o.label}<b>{o.h}h</b></button>
              ))}
            </div>
            <label className="field"><span>Hours a week</span>
              <input type="number" min="1" max="80" value={hours} onChange={(e) => setHours(Math.min(80, Math.max(1, Number(e.target.value) || 1)))} />
            </label>
          </div>

          <p className="say">
            {c.hourlyRaise > 0
              ? <>In {st.name}, a minimum wage worker at {hours} hours a week gets <b className="accent">{usd(c.annualRaise)}</b> more a year starting January 1.</>
              : <>In {st.name}, the minimum wage does not change on January 1. It stays {usd(c.r27, 2)} an hour.</>}
          </p>
          <div className="results">
            <div className="stat"><span className="k">2026 rate</span><span className="v">{usd(c.r26, 2)}</span></div>
            <div className="stat"><span className="k">Jan 1, 2027</span><span className="v accent">{usd(c.r27, 2)}</span></div>
            <div className="stat"><span className="k">Yearly pay 2027</span><span className="v">{usd(c.annual27)}</span></div>
            <div className="stat"><span className="k">Above a $7.25 job</span><span className="v up">{usd(c.overFederalYear)}</span></div>
          </div>
          <p className="note">{STATUS[st.jan2027]} {st.note} Yearly pay assumes 52 paid weeks, before taxes. Tipped, youth and training rates are not shown.</p>
        </section>

        <section className="panel">
          <h2>Every state on January 1</h2>
          <p className="dim">The federal rate sits at $7.25. If it had kept up with prices since 2009 it would be about {usd(fedToday, 2)}. A pending bipartisan Senate bill, the Higher Wages for American Workers Act, would set it at $15 and tie it to inflation.</p>
          <RateChart states={data.states} federal={FED} fedToday={fedToday} selected={code} onPick={setCode} />
        </section>

        <section className="panel">
          <h2>Sources and method</h2>
          <ul className="sources">
            {sources.map((s) => <li key={s.id}><a href={s.url} target="_blank" rel="noreferrer">{s.label}</a>. <span className="dim-inline">{s.used}.</span></li>)}
          </ul>
          <p className="note">Data as of {data.asOf}. The effective rate is the higher of the state rate and $7.25. Inflation adjustment: $7.25 times CPI-U October 2026 ({FED.cpiLatest}) divided by CPI-U July 2009 ({FED.cpiJul2009}). <a href="/minimum-wage-2027_sources.xlsx">Download the sources workbook</a>.</p>
        </section>
      </main>
    </>
  );
}
