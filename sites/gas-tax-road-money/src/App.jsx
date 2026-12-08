import { useEffect, useMemo, useState } from 'react';
import data from './data/roads.json';
import StateChart from './components/StateChart.jsx';
import { driverTax, annualize, perDay, rankStates, usd, usdShort, daysBetween, todayInEastern } from './lib.js';

const ft = data.fuelTax;
const ext = data.extension;

function NumField({ id, label, hint, value, onChange, step, unit }) {
  return (
    <label className="field" htmlFor={id}>
      <span className="k">{label}</span>
      <span className="money">
        <input id={id} type="number" inputMode="decimal" min="0" step={step} value={value}
          onChange={(e) => onChange(e.target.value === '' ? '' : Math.max(0, Number(e.target.value)))} />
        <span aria-hidden="true" className="dim">{unit}</span>
      </span>
      {hint && <span className="hint">{hint}</span>}
    </label>
  );
}

export default function App() {
  const [miles, setMiles] = useState(12000);
  const [mpg, setMpg] = useState(25);
  const [fuel, setFuel] = useState('gasoline');
  const [state, setState] = useState('Virginia');
  const [today, setToday] = useState(todayInEastern());
  useEffect(() => { const id = setInterval(() => setToday(todayInEastern()), 60_000); return () => clearInterval(id); }, []);

  const days = daysBetween(today, ext.end);
  const countdown = days > 1 ? `${days} days` : days === 1 ? '1 day' : days === 0 ? 'Today' : 'Passed';
  const t = driverTax({ miles, mpg, fuel }, ft);
  const ranked = useMemo(() => rankStates(data.states), []);
  const st = ranked.find((s) => s.name === state) || ranked[0];
  const stYear = annualize(st.extension, ext.days);
  const stDay = perDay(st.extension, ext.days);
  const fedCents = fuel === 'diesel' ? ft.dieselCents : ft.gasolineCents;

  return (
    <>
      <nav className="nav"><div className="wrap">
        <a className="brand" href="https://translatingpolicy.com">translating<span>.</span>policy</a>
        <span className="here">Your Gas Tax, Your Road Money</span>
      </div></nav>

      <main className="wrap">
        <header className="hero">
          <p className="eyebrow">Federal highway law, deadline {ext.end}</p>
          <h1>You pay 18.4 cents a gallon. <em>Here is what comes back.</em></h1>
          <p className="lede">
            Every gallon of gas sends 18.4 cents to Washington, the same rate since {ft.unchangedSince}. That money pays for the roads and bridges in your state.
            The law that sends it back runs out on Dec 11, and the fund it goes into runs dry in {data.trustFund.exhaustedYear}, according to the Congressional Budget Office.
          </p>
          <div className="tiles">
            <div className="tile"><span className="k">Highway law runs out in</span><div className="n">{countdown}</div><p className="m">Short extension ends {ext.end}</p></div>
            <div className="tile"><span className="k">Federal tax per gallon</span><div className="n">{ft.gasolineCents}<small>cents gas</small></div><p className="m">{ft.dieselCents} cents diesel. Unchanged since {ft.unchangedSince}</p></div>
            <div className="tile"><span className="k">Sent to states, Oct 1 to Dec 11</span><div className="n">{usdShort(ext.apportionedTotal).replace(' billion', 'B')}</div><p className="m">About {usdShort(ext.annualizedTotal)} a year. {ext.notice}</p></div>
            <div className="tile"><span className="k">Trust fund runs dry</span><div className="n">{data.trustFund.exhaustedYear}</div><p className="m">CBO projection, June 2026</p></div>
          </div>
          <p className="status"><b>Where it stands</b>Highway programs run on a {ext.days} day extension through Dec 11. Congress is weighing a longer stopgap with the rest of government funding. A full multi-year highway bill has not passed.</p>
        </header>

        <section aria-labelledby="calc">
          <div className="sec-title"><h2 id="calc">What you pay</h2><small>Nothing you type leaves this page</small></div>
          <div className="inputs">
            <NumField id="miles" label="Miles you drive a year" hint="Check your odometer or last service record" value={miles} onChange={setMiles} step={500} unit="miles" />
            <NumField id="mpg" label="Your miles per gallon" hint="Check your dashboard or fueleconomy.gov" value={mpg} onChange={setMpg} step={1} unit="mpg" />
            <label className="field" htmlFor="fuel">
              <span className="k">Fuel</span>
              <select id="fuel" value={fuel} onChange={(e) => setFuel(e.target.value)}>
                <option value="gasoline">Gasoline ({ft.gasolineCents} cents federal)</option>
                <option value="diesel">Diesel ({ft.dieselCents} cents federal)</option>
              </select>
              <span className="hint">Electric cars pay no federal fuel tax</span>
            </label>
            <label className="field" htmlFor="state">
              <span className="k">Your state</span>
              <select id="state" value={state} onChange={(e) => setState(e.target.value)}>
                {data.states.map((s) => <option key={s.name} value={s.name}>{s.name}</option>)}
              </select>
              <span className="hint">For the highway money your state gets</span>
            </label>
          </div>

          <div className="answer">
            <p className="big">You pay about <b className="pos">{usd(t.federal)}</b> a year in federal fuel tax, about {usd(t.federalPerMonth, 2)} a month, on {Math.round(t.gallons).toLocaleString('en-US')} gallons.</p>
            <p className="dim">State fuel taxes add about {usd(t.state)} more at the {fuel === 'diesel' ? ft.stateAvgDieselCents.toFixed(2) : ft.stateAvgGasolineCents.toFixed(2)} cent national average (EIA, {ft.stateAvgAsOf}). Your own state's rate may be higher or lower.</p>
          </div>
        </section>

        <section aria-labelledby="state-money">
          <div className="sec-title"><h2 id="state-money">What {st.name} gets back</h2><small>Formula highway money, FHWA</small></div>
          <div className="answer">
            <p className="big">{st.name} gets <b className="pos">{usdShort(st.extension)}</b> for Oct 1 to Dec 11, about <b className="pos">{usdShort(stYear)}</b> a year at that pace.</p>
            <p className="dim">That is about {usdShort(stDay)} a day, rank {st.rank} of 51, and {(st.share * 100).toFixed(1)}% of what all states get. If Congress lets the law lapse, new formula money stops flowing until it acts.</p>
          </div>
          <StateChart ranked={ranked} selected={st.name} days={ext.days} />
        </section>

        <section className="method" aria-labelledby="how">
          <div className="sec-title"><h2 id="how">How this works</h2><small>Checked {data.checked}</small></div>
          <p>Your tax: miles divided by miles per gallon gives gallons. Gallons times {fedCents} cents gives the federal tax. Most of it goes to the Highway Trust Fund. This page does not split out the small share for other funds.</p>
          <p>Your state's money: FHWA's Oct 1 notice lists each state's apportionment for the {ext.days} day extension, Oct 1 to Dec 11, 2026, for nine formula programs. These are amounts before later set asides, penalties and sequestration. The yearly figure multiplies by 365 and divides by {ext.days}, the same way FHWA annualizes its total. It is a pace, not a promise of next year's money.</p>
          <p>This leaves out transit money, grant programs outside the nine formulas, and the money that ran on the 2021 infrastructure law's advance funding, which ended Sept 30. It does not compare what each state's drivers pay with what the state gets back.</p>
          <p>Sources: <a className="src" href={ext.url}>FHWA Notice N 4510.916</a> (<a className="src" href={ext.xlsxUrl}>state table</a>), <a className="src" href={ft.url}>FHWA federal fuel tax rates</a>, <a className="src" href={ft.stateAvgUrl}>EIA fuel tax FAQ</a>, <a className="src" href={data.trustFund.url}>CBO Highway Trust Fund</a>. Update src/data/roads.json when Congress passes a new extension or a full bill.</p>
        </section>

        <footer className="site-footer"><span>translating.policy</span><a href="https://translatingpolicy.com">All dashboards</a></footer>
      </main>
    </>
  );
}
