import { useMemo, useState } from 'react';
import rates from './data/rates.json';
import PaymentChart from './components/PaymentChart.jsx';
import { compare, loanAmount, limitStatus, totalInterest, usd } from './lib.js';

const pct = (v) => `${v.toFixed(2)}%`;
const SIZES = [200000, 320000, 450000, 600000];

function Money({ id, label, hint, value, onChange, step = 5000 }) {
  return (
    <label className="field" htmlFor={id}>
      <span className="k">{label}</span>
      <span className="money"><span aria-hidden="true">$</span>
        <input id={id} type="number" inputMode="decimal" min="0" step={step} value={value}
          onChange={(e) => onChange(e.target.value === '' ? '' : Math.max(0, Number(e.target.value)))} />
      </span>
      {hint && <span className="hint">{hint}</span>}
    </label>
  );
}

export default function App() {
  const [price, setPrice] = useState(400000);
  const [down, setDown] = useState(20);
  const [term, setTerm] = useState(30);
  const p = rates.pmms;
  const r = term === 30 ? p.thirty : p.fifteen;
  const loan = loanAmount(+price || 0, down);
  const c = compare(loan, r.now, r.yearAgo, term);
  const L = rates.loanLimits;
  const status = limitStatus(loan, L.baseline2027, L.ceiling2027);
  const interestNow = totalInterest(loan, r.now, term);

  const rows = useMemo(() => SIZES.map((s) => {
    const k = compare(s, r.now, r.yearAgo, term);
    return { label: `$${s / 1000}k`, now: k.now, then: k.then };
  }), [term]);

  return (
    <>
      <nav className="nav"><div className="wrap">
        <a className="brand" href="https://translatingpolicy.com">translating<span>.</span>policy</a>
        <span className="here">Your Mortgage Payment Now</span>
      </div></nav>

      <main className="wrap">
        <header className="hero">
          <p className="eyebrow">Freddie Mac weekly survey, {p.weekOf}</p>
          <h1>Same house, a year later. <em>About {usd(compare(320000, p.thirty.now, p.thirty.yearAgo, 30).perMonth)} more a month.</em></h1>
          <p className="lede">
            The average 30 year mortgage rate is {pct(p.thirty.now)} this week, a full point above the {pct(p.thirty.yearAgo)} of a year ago.
            On a $320,000 loan that is the difference between {usd(compare(320000, p.thirty.now, p.thirty.yearAgo, 30).then)} and {usd(compare(320000, p.thirty.now, p.thirty.yearAgo, 30).now)} a month.
            Type a price and down payment to see yours.
          </p>
          <div className="tiles">
            <div className="tile"><span className="k">30 year fixed</span><div className="n">{pct(p.thirty.now)}</div><p className="m">{pct(p.thirty.lastWeek)} last week, {pct(p.thirty.yearAgo)} a year ago</p></div>
            <div className="tile"><span className="k">15 year fixed</span><div className="n">{pct(p.fifteen.now)}</div><p className="m">{pct(p.fifteen.lastWeek)} last week, {pct(p.fifteen.yearAgo)} a year ago</p></div>
            <div className="tile"><span className="k">Fed target, Dec 9</span><div className="n">{rates.fed.lower.toFixed(2)}<small>to {rates.fed.upper.toFixed(2)}%</small></div><p className="m">Raised 1/4 point, vote {rates.fed.vote}</p></div>
            <div className="tile"><span className="k">2027 conforming limit</span><div className="n">{usd(L.baseline2027)}</div><p className="m">Up from {usd(L.baseline2026)} in 2026</p></div>
          </div>
          <p className="status"><b>Freddie Mac</b>"{p.quote}" <a className="src" href={p.url}>PMMS</a></p>
        </header>

        <section aria-labelledby="calc">
          <div className="sec-title"><h2 id="calc">Your numbers</h2><small>Nothing you type leaves this page</small></div>
          <div className="inputs">
            <Money id="price" label="Home price" value={price} onChange={setPrice} />
            <label className="field" htmlFor="down">
              <span className="k">Down payment: {down}% ({usd(((+price || 0) * down) / 100)})</span>
              <input id="down" type="range" min="0" max="50" step="1" value={down} onChange={(e) => setDown(+e.target.value)} />
              <span className="hint">The survey rate assumes 20% down and strong credit. Less down usually means a higher rate plus mortgage insurance.</span>
            </label>
            <label className="field" htmlFor="term">
              <span className="k">Loan term</span>
              <select id="term" value={term} onChange={(e) => setTerm(+e.target.value)}>
                <option value={30}>30 year fixed</option>
                <option value={15}>15 year fixed</option>
              </select>
              <span className="hint">Loan amount: {usd(loan)}</span>
            </label>
          </div>

          <div className="answer">
            <p className="big">At this week's {pct(r.now)} your payment is <b className="neg">{usd(c.now)}</b> a month, <b className="neg">{usd(c.perMonth)}</b> more than at last year's {pct(r.yearAgo)}.</p>
            <p className="dim">That is {usd(c.perYear)} a year. The payment you could have locked a year ago ({usd(c.then)}) now carries a loan of about {usd(c.sameBudgetLoan)}, {usd(c.buyingPowerLost)} less house. Over the full {term} years you would pay about {usd(interestNow)} in interest at today's rate.</p>
            <p className={`flag ${status === 'conforming' ? '' : 'over'}`}>
              {status === 'conforming' && <>Your {usd(loan)} loan is under the 2027 national conforming limit of {usd(L.baseline2027)}, so it fits standard Fannie Mae and Freddie Mac rules in every county.</>}
              {status === 'high-cost' && <>Your {usd(loan)} loan is over the 2027 baseline of {usd(L.baseline2027)}. It counts as conforming only in a high cost county whose limit is at least this high (up to {usd(L.ceiling2027)}). Elsewhere it is a jumbo loan, and jumbo rates can differ from the survey.</>}
              {status === 'jumbo' && <>Your {usd(loan)} loan is over the 2027 high cost ceiling of {usd(L.ceiling2027)}, so it is a jumbo loan in the lower 48 states. The survey rate does not cover jumbo loans.</>}
            </p>
          </div>

          <PaymentChart rows={rows} />

          <table className="tbl">
            <thead><tr><th scope="col">Loan</th><th scope="col">A year ago</th><th scope="col">This week</th><th scope="col">More per month</th><th scope="col">More per year</th></tr></thead>
            <tbody>{SIZES.map((s) => { const k = compare(s, r.now, r.yearAgo, term); return (
              <tr key={s}><th scope="row">{usd(s)}</th><td>{usd(k.then)}</td><td>{usd(k.now)}</td><td className="neg">+{usd(k.perMonth)}</td><td className="neg">+{usd(k.perYear)}</td></tr>); })}
            </tbody>
          </table>
        </section>

        <section className="method" aria-labelledby="how">
          <div className="sec-title"><h2 id="how">How this works</h2><small>Checked {rates.checked}</small></div>
          <p>Monthly payment is principal and interest on a fixed rate loan: loan times the monthly rate, divided by one minus (1 plus the monthly rate) to the power of minus the number of months. It leaves out property tax, homeowners insurance, HOA dues and mortgage insurance, which can add hundreds a month.</p>
          <p>The rates are Freddie Mac's weekly national averages for borrowers with 20% down and strong credit. Your quote depends on your credit score, down payment, points and lender. The Fed's Dec 9 move does not set mortgage rates directly; they follow longer term Treasury yields. If you already have a fixed rate mortgage, your payment does not change.</p>
          <p>Loan limits are the national 2027 one unit figures. Your county may sit anywhere between the baseline and the ceiling; FHFA publishes the full county list. Alaska and Hawaii have higher limits ({usd(L.akhiBaseline2027)} baseline). The 2027 limits here come from trade press reports of the FHFA announcement and still need a check against FHFA's own release.</p>
          <p>Sources: <a className="src" href={p.url}>Freddie Mac PMMS</a>, <a className="src" href={rates.fed.url}>Dec 9 FOMC statement</a>, <a className="src" href={L.countyListUrl}>FHFA 2027 county limits</a>, <a className="src" href={L.secondaryUrls[0]}>HousingWire</a>, <a className="src" href={L.secondaryUrls[1]}>NAHB</a>. Update src/data/rates.json each Thursday after the survey.</p>
        </section>

        <footer className="site-footer"><span>translating.policy</span><a href="https://translatingpolicy.com">All dashboards</a></footer>
      </main>
    </>
  );
}
