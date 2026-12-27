import { useMemo, useState } from 'react';
import data from './data/tax.json';
import sources from './data/sources.json';
import { compare, breakEvenIncome, bracketsFor } from './lib/tax.js';
import BracketChart from './components/BracketChart.jsx';

const usd = (n) => `$${Math.round(Math.abs(n)).toLocaleString('en-US')}`;
const pct = (n, d = 1) => `${(n * 100).toFixed(d)}%`;
const PRESETS = [
  { label: 'Single, $45k', status: 'single', income: 45000, kids: 0, over65: 0 },
  { label: 'Single, $80k', status: 'single', income: 80000, kids: 0, over65: 0 },
  { label: 'Couple, 2 kids, $110k', status: 'mfj', income: 110000, kids: 2, over65: 0 },
  { label: 'Single parent, $55k', status: 'hoh', income: 55000, kids: 1, over65: 0 },
  { label: 'Retired couple, $70k', status: 'mfj', income: 70000, kids: 0, over65: 2 },
];

export default function App() {
  const [inp, setInp] = useState(PRESETS[1]);
  const set = (k) => (e) => setInp((s) => ({ ...s, label: null, [k]: e.target.type === 'number' ? Number(e.target.value) : e.target.value }));
  const r = useMemo(() => compare(data, inp), [inp]);
  const be = useMemo(() => breakEvenIncome(data, inp), [inp]);
  const sd26 = data.years['2026'].standardDeduction, sd27 = data.years['2027'].standardDeduction;
  const top12 = bracketsFor(data, '2027', 'single')[1].to;
  const saved = -r.change;

  return (
    <>
      <nav className="nav"><div className="wrap">
        <a className="brand" href="https://translatingpolicy.com">translating<span>.</span>policy</a>
        <span className="here">2027 tax check</span>
      </div></nav>

      <main className="wrap">
        <header className="hero">
          <p className="eyebrow">IRS inflation adjustments, released Nov. 5, 2026</p>
          <h1>Same pay, <em>new brackets</em></h1>
          <p className="lede">
            On Jan. 1 every federal tax bracket and the standard deduction move up for inflation. If your pay stays
            the same, you owe a little less. If your raise only keeps up with prices, your bill stays about flat.
            Type your numbers to see which one you are.
          </p>
          <div className="tiles">
            <div className="tile"><span className="k">Standard deduction, single</span><div className="n">{usd(sd27.single)}<small>was {usd(sd26.single)}</small></div></div>
            <div className="tile"><span className="k">Standard deduction, married</span><div className="n">{usd(sd27.mfj)}<small>was {usd(sd26.mfj)}</small></div></div>
          </div>
        </header>

        <section className="panel" aria-labelledby="calc">
          <h2 id="calc">Your federal income tax, 2026 vs 2027</h2>
          <p className="dim">Estimate only. Uses the standard deduction and the child tax credit; no itemizing, no other credits or deductions.</p>
          <div className="presets" role="group" aria-label="Examples">
            {PRESETS.map((p) => (
              <button key={p.label} className={inp.label === p.label ? 'on' : ''} onClick={() => setInp(p)}>{p.label}</button>
            ))}
          </div>
          <div className="controls">
            <label className="field"><span>Filing status</span>
              <select value={inp.status} onChange={set('status')}>
                {Object.entries(data.statuses).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
            <label className="field"><span>Income (AGI) $</span>
              <input type="number" min="0" step="1000" inputMode="numeric" value={inp.income} onChange={set('income')} /></label>
            <label className="field small"><span>Kids under 17</span>
              <input type="number" min="0" max="10" value={inp.kids} onChange={set('kids')} /></label>
            <label className="field small"><span>People 65+</span>
              <input type="number" min="0" max="2" value={inp.over65} onChange={set('over65')} /></label>
          </div>

          <p className="say">
            {r.y2027.after === 0 && r.y2026.after === 0
              ? <>You owe no federal income tax in either year at this income.</>
              : saved > 0
                ? <>On the same income you owe <b className="accent">{usd(saved)} less</b> in 2027, about {usd(saved / 12)} a month.</>
                : saved < 0 ? <>On the same income you owe <b className="up">{usd(saved)} more</b> in 2027.</>
                  : <>Your tax is the same in both years.</>}
            {be && <> To owe the same as this year, your income would have to rise to <b>{usd(be)}</b> ({pct(be / inp.income - 1)} more).</>}
          </p>

          <div className="results">
            <div className="stat"><span className="k">Tax 2026</span><span className="v">{usd(r.y2026.after)}</span></div>
            <div className="stat"><span className="k">Tax 2027</span><span className="v accent">{usd(r.y2027.after)}</span></div>
            <div className="stat"><span className="k">Top rate you hit</span><span className="v">{pct(r.y2027.marginal, 0)}</span></div>
            <div className="stat"><span className="k">Share of income</span><span className="v">{pct(r.y2027.effective)}</span></div>
          </div>
          {r.y2027.creditUnused > 0 && (
            <p className="note">Your child tax credit is larger than your tax. Up to {usd(data.years['2027'].childTaxCreditRefundable)} per child of the rest can come back as a refund if you have earned income; this page does not estimate that part.</p>
          )}
          <BracketChart data={data} status={inp.status} rows={[r.y2026, r.y2027]} />
        </section>

        <section className="panel" aria-labelledby="how">
          <h2 id="how">How it works</h2>
          <ol className="steps">
            <li>Start with your income and subtract the standard deduction ({usd(sd27.single)} single, {usd(sd27.mfj)} married filing jointly in 2027), plus an extra amount for each person 65 or older.</li>
            <li>The rest is taxed in slices. In 2027 a single filer pays 10% on the first {usd(bracketsFor(data, '2027', 'single')[0].to)}, 12% up to {usd(top12)}, then 22%, and so on. Only the slice above each line gets the higher rate.</li>
            <li>Because every line moved up about 3%, more of your income lands in the lower slices. That is the whole saving.</li>
            <li>The child tax credit rises to {usd(data.years['2027'].childTaxCredit)} per child (from {usd(data.years['2026'].childTaxCredit)}) and comes off the tax.</li>
            <li>Your paycheck withholding uses the new tables starting in January, so the change shows up a little each payday, not only at tax time.</li>
          </ol>
          <p className="note">Not included: state and local tax, payroll tax (Social Security and Medicare), itemized deductions, the senior, tips, overtime and car-loan deductions, the earned income tax credit and other credits. Not tax advice.</p>
        </section>

        <section className="panel" aria-labelledby="src">
          <h2 id="src">Sources</h2>
          <ul className="sources">
            {sources.map((s) => (
              <li key={s.id}><a href={s.url} target="_blank" rel="noreferrer">{s.label}</a><span>{s.used}. Updates: {s.cadence}.</span></li>
            ))}
          </ul>
          <p className="note">Figures as of {data.asOf}. Methodology workbook: <a href="/tax-brackets-2027_sources.xlsx">tax-brackets-2027_sources.xlsx</a>.</p>
        </section>
      </main>
      <footer className="foot wrap">translating.policy · plain-language felt impact first, then the mechanics</footer>
    </>
  );
}
