import { useEffect, useMemo, useState } from 'react';
import rates from './data/rates.json';
import ScenarioChart from './components/ScenarioChart.jsx';
import { debtChange, savingsChange, netYearly, primeAfter, usd, daysBetween, todayInEastern } from './lib.js';

const pct = (v) => `${v.toFixed(2)}%`;

function Field({ id, label, hint, value, onChange, step = 100, max }) {
  return (
    <label className="field" htmlFor={id}>
      <span className="k">{label}</span>
      <span className="money"><span aria-hidden="true">$</span>
        <input id={id} type="number" inputMode="decimal" min="0" max={max} step={step} value={value}
          onChange={(e) => onChange(e.target.value === '' ? '' : Math.max(0, Number(e.target.value)))} />
      </span>
      {hint && <span className="hint">{hint}</span>}
    </label>
  );
}

export default function App() {
  const [card, setCard] = useState(6000);
  const [heloc, setHeloc] = useState(0);
  const [savings, setSavings] = useState(5000);
  const [pass, setPass] = useState(50);
  const [today, setToday] = useState(todayInEastern());
  useEffect(() => { const id = setInterval(() => setToday(todayInEastern()), 60_000); return () => clearInterval(id); }, []);

  const days = daysBetween(today, rates.meeting.decisionDate);
  const countdown = days > 1 ? `${days} days` : days === 1 ? '1 day' : days === 0 ? 'Today' : 'Decided';
  const h = { card: +card || 0, heloc: +heloc || 0, savings: +savings || 0, passThrough: pass / 100 };

  const rows = useMemo(() => rates.scenarios.map((s) => {
    const r = netYearly(h, s.change);
    return { ...s, ...r, prime: primeAfter(rates.fedFunds.upper, s.change) };
  }), [h.card, h.heloc, h.savings, h.passThrough]);
  const q = rows.find((r) => r.id === 'q');
  const cardNow = (h.card * rates.creditCard.assessedInterest) / 100;

  return (
    <>
      <nav className="nav"><div className="wrap">
        <a className="brand" href="https://translatingpolicy.com">translating<span>.</span>policy</a>
        <span className="here">Fed Rate Check</span>
      </div></nav>

      <main className="wrap">
        <header className="hero">
          <p className="eyebrow">Federal Reserve decision, {rates.meeting.dates}</p>
          <h1>The Fed decides Dec 9. <em>Here is what it costs you.</em></h1>
          <p className="lede">
            If you carry a credit card balance or a home equity line, your rate moves with the Fed within a billing cycle or two.
            Type what you owe and what you have saved to see a hold, a quarter point and a half point in dollars.
          </p>
          <div className="tiles">
            <div className="tile"><span className="k">Decision in</span><div className="n">{countdown}</div><p className="m">Statement at {rates.meeting.decisionTimeET} ET, {rates.meeting.decisionDate}</p></div>
            <div className="tile"><span className="k">Fed target now</span><div className="n">{rates.fedFunds.lower.toFixed(2)}<small>to {rates.fedFunds.upper.toFixed(2)}%</small></div><p className="m">Raised 1/4 point Sept 16, held Oct 28</p></div>
            <div className="tile"><span className="k">Prime rate</span><div className="n">{pct(rates.prime.value)}</div><p className="m">Top of the Fed range plus 3. H.15, {rates.prime.asOf}</p></div>
            <div className="tile"><span className="k">Avg card APR, if you pay interest</span><div className="n">{pct(rates.creditCard.assessedInterest)}</div><p className="m">Fed G.19, {rates.creditCard.period}</p></div>
          </div>
          <p className="status"><b>What the Fed signaled</b>{rates.minutesSignal.text} <a className="src" href={rates.minutesSignal.url}>Oct 27-28 minutes</a></p>
        </header>

        <section aria-labelledby="calc">
          <div className="sec-title"><h2 id="calc">Your numbers</h2><small>Nothing you type leaves this page</small></div>
          <div className="inputs">
            <Field id="card" label="Credit card balance you carry" hint="Most cards are tied to prime" value={card} onChange={setCard} />
            <Field id="heloc" label="Home equity line (HELOC) balance" hint="Variable rate, tied to prime" value={heloc} onChange={setHeloc} step={1000} />
            <Field id="savings" label="Savings in a high yield account" hint="Banks pass on only part of a move" value={savings} onChange={setSavings} step={500} />
            <label className="field" htmlFor="pass">
              <span className="k">Share your bank passes on to savers: {pass}%</span>
              <input id="pass" type="range" min="0" max="100" step="5" value={pass} onChange={(e) => setPass(+e.target.value)} />
              <span className="hint">Your guess. Check your bank's rate after Dec 9.</span>
            </label>
          </div>

          <div className="answer">
            <p className="big">A quarter point hike costs you <b className="neg">{usd(q.debt)}</b> more a year in interest
              {h.savings > 0 && <> and earns you <b className="pos">{usd(q.save)}</b> more on savings</>}.</p>
            {h.card > 0 && <p className="dim">At the average {pct(rates.creditCard.assessedInterest)} APR you already pay about {usd(cardNow)} a year on {usd(h.card)} of card debt, before any move.</p>}
          </div>

          <ScenarioChart rows={rows} />

          <table className="tbl">
            <thead><tr><th scope="col">Dec 9 outcome</th><th scope="col">Prime becomes</th><th scope="col">Card, per month</th><th scope="col">HELOC, per month</th><th scope="col">Net per year</th></tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.id}>
                <th scope="row">{r.label}</th><td>{pct(r.prime)}</td>
                <td>+{usd(debtChange(h.card, r.change).perMonth, 2)}</td>
                <td>+{usd(debtChange(h.heloc, r.change).perMonth, 2)}</td>
                <td className={r.net < 0 ? 'neg' : ''}>{r.net < 0 ? '-' : '+'}{usd(Math.abs(r.net))}</td>
              </tr>))}
            </tbody>
          </table>
        </section>

        <section className="method" aria-labelledby="how">
          <div className="sec-title"><h2 id="how">How this works</h2><small>Checked {rates.checked}</small></div>
          <p>Banks set the prime rate at the top of the Fed's target range plus 3 points, so prime is {pct(rates.prime.value)} today. Most credit cards and HELOCs charge prime plus a fixed margin, so a 1/4 point Fed move adds 1/4 point to your APR. Extra interest is your balance times the change divided by 12 each month.</p>
          <p>This leaves out fixed rate loans. A fixed mortgage, car loan or federal student loan you already have does not change. New mortgage rates follow longer term Treasury yields more than the Fed's rate. Savings rates are set by each bank; the slider is your own assumption.</p>
          <p>Sources: <a className="src" href={rates.meeting.url}>FOMC calendar</a>, <a className="src" href={rates.fedFunds.urls[0]}>Sept 16 statement</a>, <a className="src" href={rates.fedFunds.urls[1]}>Oct 28 statement</a>, <a className="src" href={rates.minutesSignal.url}>Oct minutes</a>, <a className="src" href={rates.prime.url}>H.15 prime rate</a>, <a className="src" href={rates.creditCard.url}>G.19 card rates</a>. After Dec 9, update src/data/rates.json with the new range.</p>
        </section>

        <footer className="site-footer"><span>translating.policy</span><a href="https://translatingpolicy.com">All dashboards</a></footer>
      </main>
    </>
  );
}
