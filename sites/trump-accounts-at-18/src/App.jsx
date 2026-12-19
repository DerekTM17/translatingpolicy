import { useMemo, useState } from 'react';
import rules from './data/rules.json';
import sources from './data/sources.json';
import GrowthChart from './components/GrowthChart.jsx';
import { capMonthly, eligibility, project, scenarios, usd } from './lib/account.js';

const YEARS = Array.from({ length: 2026 - 2009 + 1 }, (_, i) => 2026 - i);
const PRESETS = [
  { id: 'seed', label: 'Claim it, add nothing', monthly: 0, employer: 0 },
  { id: 'gift', label: '$25 a month', monthly: 25, employer: 0 },
  { id: 'job', label: '$50 a month + $500 employer', monthly: 50, employer: 500 },
  { id: 'max', label: 'The $5,000 max', monthly: 5000 / 12, employer: 0 },
];

export default function App() {
  const [birth, setBirth] = useState(2026);
  const [claimed, setClaimed] = useState(true);
  const [dellZip, setDellZip] = useState(true);
  const [monthly, setMonthly] = useState(25);
  const [employer, setEmployer] = useState(0);
  const [pick, setPick] = useState('mid');

  const e = eligibility(birth, rules);
  const cap = capMonthly(monthly, employer, rules);
  const oneTime = (claimed && e.seed ? rules.seed.amount : 0) + (claimed && e.dell && dellZip ? rules.dellPledge.amount : 0);
  const input = { birthYear: birth, oneTime, monthly: cap.monthly, employerYear: cap.employerYear };
  const runs = useMemo(() => scenarios(input, rules), [birth, oneTime, cap.monthly, cap.employerYear]);
  const deposits = useMemo(() => project({ ...input, rate: 0 }).series, [birth, oneTime, cap.monthly, cap.employerYear]);
  const sel = runs.find((r) => r.id === pick);
  const seedOnly = project({ birthYear: 2026, oneTime: rules.seed.amount, rate: 0.06 }).value;

  return (
    <>
      <nav className="nav"><div className="wrap">
        <a className="brand" href="https://translatingpolicy.com">translating<span>.</span>policy</a>
        <span className="here">Trump Accounts at 18</span>
      </div></nav>

      <main className="wrap">
        <header className="hero">
          <p className="eyebrow">Accounts open since Oct 1, 2026</p>
          <h1>Over 60 million kids have an account. <em>The $1,000 waits for a parent to claim it.</em></h1>
          <p className="lede">
            Treasury opened a Trump Account for every eligible child under 18. Babies born 2025 through 2028 get a one-time
            $1,000 from the government, but only after a parent or guardian claims the account in the official app. Family,
            friends and employers can add up to $5,000 a year. The money is locked until the year your child turns 18.
          </p>
          <div className="tiles">
            <div className="tile"><span className="k">$1,000 left alone to 18, at 6% a year</span><span className="n">{usd(seedOnly)}</span></div>
            <div className="tile"><span className="k">Yearly limit for family, friends and employers</span><span className="n">$5,000</span></div>
          </div>
        </header>

        <section className="panel">
          <h2>Your child's account at 18</h2>
          <p className="dim">Pick the birth year and what you might put in. The page shows three return paths because nobody knows what stocks will do.</p>
          <div className="controls">
            <label className="field"><span>Born in</span>
              <select value={birth} onChange={(ev) => setBirth(Number(ev.target.value))}>
                {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </label>
            <label className="field"><span>You add each month</span>
              <input type="number" min="0" max="417" step="5" value={Math.round(monthly)} onChange={(ev) => setMonthly(Math.max(0, Number(ev.target.value) || 0))} />
            </label>
            <label className="field"><span>Employer adds each year</span>
              <input type="number" min="0" max="2500" step="100" value={employer} onChange={(ev) => setEmployer(Math.max(0, Number(ev.target.value) || 0))} />
            </label>
          </div>
          <div className="presets" role="group" aria-label="Presets" style={{ marginTop: 12 }}>
            {PRESETS.map((p) => (
              <button key={p.id} className={Math.round(monthly) === Math.round(p.monthly) && employer === p.employer ? 'on' : ''}
                onClick={() => { setMonthly(p.monthly); setEmployer(p.employer); }}>{p.label}</button>
            ))}
          </div>
          <div className="checks">
            <label><input type="checkbox" checked={claimed} onChange={(ev) => setClaimed(ev.target.checked)} /> A parent has claimed the account</label>
            {e.dell && <label><input type="checkbox" checked={dellZip} onChange={(ev) => setDellZip(ev.target.checked)} /> We live in a ZIP code with median income under $150,000 (Dell $250 pledge)</label>}
          </div>

          <p className="say">
            {e.seed && !claimed && <>Unclaimed, this account gets no $1,000. </>}
            By January {e.payoutYear}, {usd(sel.deposited)} put in could grow to <b className="accent">{usd(sel.value)}</b> at {Math.round(sel.rate * 100)}% a year.
            {' '}At 4% it would be {usd(runs[0].value)}; at 8%, {usd(runs[2].value)}.
          </p>
          <div className="sorter" role="group" aria-label="Return path">
            {runs.map((r) => <button key={r.id} className={pick === r.id ? 'on' : ''} onClick={() => setPick(r.id)}>{r.label} {Math.round(r.rate * 100)}%</button>)}
          </div>
          <div className="results">
            <div className="stat"><span className="k">Free money in</span><span className="v accent">{usd(oneTime)}</span></div>
            <div className="stat"><span className="k">Your deposits</span><span className="v">{usd(sel.deposited - oneTime)}</span></div>
            <div className="stat"><span className="k">Growth</span><span className="v up">{usd(sel.growth)}</span></div>
            <div className="stat"><span className="k">Unlocks</span><span className="v">Jan {e.payoutYear}</span></div>
          </div>
          <GrowthChart runs={runs} deposits={deposits} pick={pick} />
          <p className="note">
            {e.seed ? 'Born 2025 through 2028: eligible for the $1,000 seed if a U.S. citizen with a valid Social Security number. ' : 'Born before 2025: no $1,000 seed. '}
            {e.dell ? 'Ages 10 and under without the seed may get $250 from the Dell pledge; it is a private pledge, not a law. ' : ''}
            {cap.capped ? `Family plus employer deposits are capped at $5,000 a year, so your monthly amount is trimmed to ${usd(cap.monthly)}. ` : ''}
            {rules.returnNote} Deposits start July 2026, when contributions first became allowed. Fees and inflation are not taken out.
          </p>
        </section>

        <section className="panel">
          <h2>How it works</h2>
          <ol className="steps">
            <li><b>Claim it.</b> {rules.autoEnrollment.rule}</li>
            <li><b>Add money if you want.</b> Parents, relatives, friends and employers share one $5,000 yearly limit. An employer can give up to $2,500 a year, and that is not taxed as the worker's pay.</li>
            <li><b>It is invested for you.</b> {rules.investments.rule}</li>
            <li><b>It stays locked.</b> {rules.withdrawals.rule}</li>
          </ol>
        </section>

        <section className="panel">
          <h2>Sources and method</h2>
          <ul className="sources">
            {sources.map((s) => <li key={s.id}><a href={s.url} target="_blank" rel="noreferrer">{s.label}</a>. <span className="dim-inline">{s.used}.</span></li>)}
          </ul>
          <p className="note">
            Rules as of {rules.asOf}. Monthly compounding at the chosen yearly rate; one-time deposits land in July 2026; the balance shown is on January 1 of
            the year the child turns 18. The $5,000 limit is held flat although it is indexed for inflation after 2027. Not financial advice. <a href="/trump-accounts-at-18_sources.xlsx">Download the sources workbook</a>.
          </p>
        </section>
      </main>
      <footer className="wrap foot">translating.policy · public data only · v1 prototype</footer>
    </>
  );
}
