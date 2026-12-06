import { useMemo, useState } from 'react';
import data from './data/deductions.json';
import sources from './data/sources.json';
import { estimate } from './lib/deductions.js';
import DeductionChart from './components/DeductionChart.jsx';

const usd = (n) => `$${Math.round(Math.abs(n)).toLocaleString('en-US')}`;
const pct = (n) => `${Math.round(n * 100)}%`;
const CAR_OK = { carNew: true, carUSA: true, carAfter2024: true, carPersonal: true };
const BLANK = { tips: 0, overtime: 0, overtimeMode: 'total', carInterest: 0, over65: 0, ...CAR_OK };
const PRESETS = [
  { label: 'Server, $45k with $12k tips', status: 'single', income: 45000, ...BLANK, tips: 12000 },
  { label: 'Warehouse, $70k with $9k overtime', status: 'single', income: 70000, ...BLANK, overtime: 9000 },
  { label: 'Nurse couple, $160k, $15k overtime, new car', status: 'mfj', income: 160000, ...BLANK, overtime: 15000, carInterest: 2400 },
  { label: 'Retired couple, $80k', status: 'mfj', income: 80000, ...BLANK, over65: 2 },
  { label: 'Retiree, $95k', status: 'single', income: 95000, ...BLANK, over65: 1 },
];
const D = data.deductions;

function Got({ r, what }) {
  if (!r.eligible && r.reason) return <p className="got"><span className="no">{r.reason}</span></p>;
  if (!r.base) return <p className="got">Nothing entered yet.</p>;
  return (
    <p className="got">You can deduct <b>{usd(r.amount)}</b>{r.cut > 0 && <> (income limit cut {usd(r.cut)})</>}{what}</p>
  );
}

export default function App() {
  const [inp, setInp] = useState(PRESETS[0]);
  const num = (k) => (e) => setInp((s) => ({ ...s, label: null, [k]: Number(e.target.value) }));
  const val = (k) => (e) => setInp((s) => ({ ...s, label: null, [k]: e.target.value }));
  const tick = (k) => (e) => setInp((s) => ({ ...s, label: null, [k]: e.target.checked }));
  const r = useMemo(() => estimate(data, inp), [inp]);
  const st = inp.status;
  const rows = [
    { label: 'Tips', amount: r.tips.amount, cap: D.tips.cap[st], saved: r.each.tips },
    { label: 'Overtime', amount: r.overtime.amount, cap: D.overtime.cap[st], saved: r.each.overtime },
    { label: 'Car loan interest', amount: r.carLoan.amount, cap: D.carLoan.cap[st], saved: r.each.carLoan },
    { label: 'Age 65+', amount: r.senior.amount, cap: D.senior.perPerson * D.senior.maxPeople[st], saved: r.each.senior },
  ];

  return (
    <>
      <nav className="nav"><div className="wrap">
        <a className="brand" href="https://translatingpolicy.com">translating<span>.</span>policy</a>
        <span className="here">new deductions, tax year 2026</span>
      </div></nav>

      <main className="wrap">
        <header className="hero">
          <p className="eyebrow">For the return you file in early 2027</p>
          <h1>Four new deductions. <em>What are yours worth?</em></h1>
          <p className="lede">
            Tips, overtime, interest on a new American-made car, and turning 65 each get their own federal deduction
            through 2028. You can take them even if you take the standard deduction. A deduction is not a refund
            check: it lowers the income you pay tax on, so what you keep depends on your tax bracket. Type your numbers
            to see the dollars.
          </p>
          <div className="tiles">
            <div className="tile"><span className="k">Tips deduction, most</span><div className="n">{usd(D.tips.cap.single)}<small>per return</small></div></div>
            <div className="tile"><span className="k">Senior deduction</span><div className="n">{usd(D.senior.perPerson)}<small>per person 65+</small></div></div>
          </div>
        </header>

        <section className="panel" aria-labelledby="calc">
          <h2 id="calc">What the new deductions save you</h2>
          <p className="dim">Estimate of federal income tax only, tax year 2026, standard deduction. Leave a box at 0 if it does not apply.</p>
          <div className="presets" role="group" aria-label="Examples">
            {PRESETS.map((p) => (
              <button key={p.label} className={inp.label === p.label ? 'on' : ''} onClick={() => setInp(p)}>{p.label}</button>
            ))}
          </div>
          <div className="controls">
            <label className="field"><span>Filing status</span>
              <select value={st} onChange={val('status')}>
                {Object.entries(data.statuses).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
            <label className="field"><span>Total income (AGI) $</span>
              <input type="number" min="0" step="1000" inputMode="numeric" value={inp.income} onChange={num('income')} /></label>
          </div>
          <p className="note">Total income includes your tips and overtime. The deductions come off after that.</p>

          <div className="cards">
            <div className="card">
              <h3>Tips</h3>
              <label className="field"><span>Tips received in 2026 $</span>
                <input type="number" min="0" step="500" inputMode="numeric" value={inp.tips} onChange={num('tips')} /></label>
              <p className="why">Cash or card tips customers chose to leave, in a job on the Treasury list. On a 2026 W-2 look for box 12, code TP.</p>
              <Got r={r.tips} what="." />
            </div>
            <div className="card">
              <h3>Overtime</h3>
              <label className="field"><span>Overtime pay $</span>
                <input type="number" min="0" step="500" inputMode="numeric" value={inp.overtime} onChange={num('overtime')} /></label>
              <div className="radio" role="radiogroup" aria-label="What this overtime number is">
                <label><input type="radio" name="otm" checked={inp.overtimeMode === 'total'} onChange={() => setInp((s) => ({ ...s, label: null, overtimeMode: 'total' }))} />All my overtime pay</label>
                <label><input type="radio" name="otm" checked={inp.overtimeMode === 'premium'} onChange={() => setInp((s) => ({ ...s, label: null, overtimeMode: 'premium' }))} />Just the extra half (W-2 box 12, code TT)</label>
              </div>
              <p className="why">Only the extra half of time and a half counts. $30 an hour becomes $45 for overtime; $15 of that is deductible.</p>
              <Got r={r.overtime} what="." />
            </div>
            <div className="card">
              <h3>Car loan interest</h3>
              <label className="field"><span>Interest paid in 2026 $</span>
                <input type="number" min="0" step="100" inputMode="numeric" value={inp.carInterest} onChange={num('carInterest')} /></label>
              <label className="check"><input type="checkbox" checked={inp.carNew} onChange={tick('carNew')} />Bought new, not used, and not leased</label>
              <label className="check"><input type="checkbox" checked={inp.carUSA} onChange={tick('carUSA')} />Final assembly in the U.S. (on the window sticker)</label>
              <label className="check"><input type="checkbox" checked={inp.carAfter2024} onChange={tick('carAfter2024')} />Loan taken out after Dec. 31, 2024</label>
              <label className="check"><input type="checkbox" checked={inp.carPersonal} onChange={tick('carPersonal')} />Personal use, not business</label>
              <Got r={r.carLoan} what="." />
            </div>
            <div className="card">
              <h3>Age 65 or older</h3>
              <label className="field small"><span>People 65+ by Dec. 31</span>
                <input type="number" min="0" max="2" value={inp.over65} onChange={num('over65')} /></label>
              <p className="why">{usd(D.senior.perPerson)} each, on top of the extra standard deduction you already get for age.</p>
              <Got r={r.senior} what="." />
            </div>
          </div>

          <p className="say">
            {r.before === 0
              ? <>At this income you already owe no federal income tax, so the new deductions do not lower it further.</>
              : r.saved > 0
                ? <>Together they cut your 2026 federal income tax by <b className="accent">{usd(r.saved)}</b>, from {usd(r.before)} to {usd(r.after)}.</>
                : <>None of the new deductions lower your tax with these numbers.</>}
          </p>
          <div className="results">
            <div className="stat"><span className="k">New deductions total</span><span className="v accent">{usd(r.total)}</span></div>
            <div className="stat"><span className="k">Tax saved</span><span className="v accent">{usd(r.saved)}</span></div>
            <div className="stat"><span className="k">Tax without them</span><span className="v">{usd(r.before)}</span></div>
            <div className="stat"><span className="k">Your top rate</span><span className="v">{pct(r.marginal)}</span></div>
          </div>
          <DeductionChart rows={rows} />
          <p className="note">If you had too little withheld or got raises this year, your refund can still come out smaller than this. This page compares your tax with and without the new deductions, not your refund.</p>
        </section>

        <section className="panel" aria-labelledby="how">
          <h2 id="how">How it works</h2>
          <ol className="steps">
            <li>Start with total income and subtract the standard deduction ({usd(data.tax2026.standardDeduction.single)} single, {usd(data.tax2026.standardDeduction.mfj)} married filing jointly in 2026, plus the extra amount for age).</li>
            <li>Then subtract the new deductions on Schedule 1-A: tips up to {usd(D.tips.cap.single)}, overtime premium up to {usd(D.overtime.cap.single)} ({usd(D.overtime.cap.mfj)} joint), new-car loan interest up to {usd(D.carLoan.cap.single)}, and {usd(D.senior.perPerson)} per person 65+.</li>
            <li>Each one shrinks at higher incomes. Tips and overtime lose $100 for every $1,000 over $150,000 ($300,000 joint). Car loan interest loses $200 per $1,000 over $100,000 ($200,000 joint). The senior deduction loses $60 per $1,000 over $75,000 ($150,000 joint).</li>
            <li>What is left is taxed at the 2026 rates. The tax saved is roughly the deduction times your top rate, which is why the same $10,000 of tips is worth more to someone in the 22% bracket than the 10% bracket.</li>
            <li>Married couples must file jointly for tips, overtime and the senior deduction, and a Social Security number is required. All four end after 2028 unless Congress extends them.</li>
          </ol>
          <p className="note">Not included: state tax, Social Security and Medicare payroll tax (tips and overtime are still subject to it), credits such as the EITC and child tax credit, itemized deductions, self-employment limits. Not tax advice.</p>
        </section>

        <section className="panel" aria-labelledby="src">
          <h2 id="src">Sources</h2>
          <ul className="sources">
            {sources.map((s) => (
              <li key={s.id}><a href={s.url} target="_blank" rel="noreferrer">{s.label}</a><span>{s.used}. Updates: {s.cadence}.</span></li>
            ))}
          </ul>
          <p className="note">Figures as of {data.asOf}. {data.notes.phaseRounding} {data.notes.magi} Methodology workbook: <a href="/new-deductions-2026_sources.xlsx">new-deductions-2026_sources.xlsx</a>.</p>
        </section>
      </main>
      <footer className="foot wrap">translating.policy · plain-language felt impact first, then the mechanics</footer>
    </>
  );
}
