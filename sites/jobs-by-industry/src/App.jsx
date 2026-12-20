import { useMemo, useState } from 'react';
import data from './data/jobs.json';
import { jobChanges, wageChange, fmtJobs, fmtMoney, rankByMonth } from './lib.js';
import Bars from './components/Bars.jsx';

const byId = Object.fromEntries(data.industries.map((i) => [i.id, i]));
const pickable = data.industries.filter((i) => i.id !== 'total');
const cpi = data.prices.cpi12mo;

export default function App() {
  const [id, setId] = useState('healthcare');
  const ind = byId[id];
  const ch = useMemo(() => jobChanges(ind), [ind]);
  const wage = ind.wageId ? data.wages[ind.wageId] : null;
  const w = useMemo(() => wageChange(wage, cpi), [wage]);
  const ranked = useMemo(() => rankByMonth(data.industries), []);
  const h = data.headline;

  return (
    <>
      <nav className="nav">
        <div className="wrap">
          <a className="brand" href="https://translatingpolicy.com">translating<span>.</span>policy</a>
          <span className="here">Jobs by industry</span>
        </div>
      </nav>

      <header className="hero wrap">
        <p className="eyebrow">November 2026 jobs report</p>
        <h1>Is your line of work <em>hiring?</em></h1>
        <p className="lede">
          The economy lost {fmtJobs(h.novChange).replace('-', '')} jobs in November, the unemployment rate held at {h.unemploymentRate}%, and
          {' '}{h.longTermShare}% of jobless people have been looking for six months or more. Pick your industry to see whether it is adding
          jobs and whether its pay is keeping up with prices.
        </p>

        <label className="picker">
          <span>Your industry</span>
          <select value={id} onChange={(e) => setId(e.target.value)}>
            {pickable.map((i) => (
              <option key={i.id} value={i.id}>{i.name}</option>
            ))}
          </select>
        </label>
        <p className="plain">{ind.plain}</p>

        <div className="tiles">
          <div className={`tile ${ch.monthK >= 0 ? 'up' : 'down'}`}>
            <span className="k">November</span>
            <div className="n">{fmtJobs(ch.monthK)}</div>
            <p className="m">jobs from October to November</p>
          </div>
          <div className={`tile ${ch.yearK >= 0 ? 'up' : 'down'}`}>
            <span className="k">Past year</span>
            <div className="n">{fmtJobs(ch.yearK)}</div>
            <p className="m">{ch.yearPct > 0 ? '+' : ''}{ch.yearPct}% since November 2025</p>
          </div>
          {w ? (
            <div className={`tile ${w.beatsPrices ? 'up' : 'down'}`}>
              <span className="k">Pay vs prices</span>
              <div className="n">{w.pct > 0 ? '+' : ''}{w.pct}%</div>
              <p className="m">average hourly pay, ${w.then.toFixed(2)} to ${w.now.toFixed(2)}, vs prices up {cpi}%</p>
            </div>
          ) : (
            <div className="tile flat">
              <span className="k">Pay vs prices</span>
              <div className="n n-small">Not published</div>
              <p className="m">BLS does not publish this pay series for government jobs</p>
            </div>
          )}
        </div>

        {w && (
          <p className="felt">
            For someone full time at the average {wage.row.toLowerCase()} wage, the past year's raise is about
            <b> {fmtMoney(w.yearlyRaise)}</b>. Keeping up with prices would have taken about <b>{fmtMoney(w.keepUp)}</b>.
            {w.gap >= 0
              ? ` That is ${fmtMoney(w.gap)} ahead of prices.`
              : ` That leaves the average worker about ${fmtMoney(-w.gap)} behind.`}
            {ind.wageId === 'eduhealth' || (ind.wageId === 'leisure' && id === 'food') ? (
              <span className="dim"> Pay figure is for the wider group: {wage.row}.</span>
            ) : null}
          </p>
        )}
      </header>

      <section className="wrap">
        <div className="sec-title">
          <h2>Who added jobs in November</h2>
          <small>change from October, seasonally adjusted</small>
        </div>
        <p className="sec-lede">Health care and professional services each added about 17,000. Restaurants, bars and hotels lost about 26,000.</p>
        <Bars rows={ranked} selected={id} onSelect={setId} />
      </section>

      <section className="wrap">
        <div className="sec-title">
          <h2>How it works</h2>
          <small>mechanics</small>
        </div>
        <ul className="method">
          <li>Job counts come from the BLS payroll survey of about 120,000 employers (Table B-1), seasonally adjusted. October and November are preliminary and get revised twice: September was first reported as +{h.sepFirstReported},000 and is now +{h.sepRevisedTo},000.</li>
          <li>Pay is average hourly earnings of all private employees in the industry (Table B-3). It is an average, so a shift toward higher or lower paid jobs moves it even if no one gets a raise.</li>
          <li>Prices: {cpi}% is the CPI for the {data.prices.period}. {data.prices.note}</li>
          <li>Yearly dollars assume 40 hours a week, 52 weeks a year (2,080 hours).</li>
          <li>Restaurants and hotels sit inside leisure and hospitality; the chart shows the smaller rows so nothing is counted twice.</li>
          <li>Next jobs report: {data.release.nextNote.replace('BLS release text: next report ', '')}</li>
        </ul>
        <div className="sec-title"><h2>Sources</h2><small>checked {data.asOf}</small></div>
        <ul className="method">
          {data.sources.map((s) => (
            <li key={s.url}><a className="src" href={s.url} target="_blank" rel="noreferrer">{s.label}</a> <span className="dim">({s.cadence})</span></li>
          ))}
        </ul>
      </section>
      <footer className="wrap foot">Public data only. Built by translating.policy.</footer>
    </>
  );
}
