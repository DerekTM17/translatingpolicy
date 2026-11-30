import { useEffect, useMemo, useState } from 'react';
import benefit from './data/benefit.json';
import drugsData from './data/drugs.json';
import sources from './data/sources.json';
import { annualOutOfPocket, capMonth, capThreshold, compareYears, daysUntil, smoothedMonthly, usd } from './lib/benefit.js';
import MonthChart from './components/MonthChart.jsx';
import DrugTable from './components/DrugTable.jsx';

const Y = benefit.years;
const PRESETS = [
  { label: 'Generics only', cost: 40 },
  { label: 'Inhaler', cost: 400 },
  { label: 'Ozempic at list price', cost: 959 },
  { label: 'Cancer drug', cost: 13000 },
];

export default function App() {
  const [monthlyCost, setMonthlyCost] = useState(959);
  const [days, setDays] = useState(() => daysUntil(benefit.openEnrollmentEnds));
  useEffect(() => {
    const id = setInterval(() => setDays(daysUntil(benefit.openEnrollmentEnds)), 60000);
    return () => clearInterval(id);
  }, []);

  const r = useMemo(() => {
    const cmp = compareYears(monthlyCost, Y);
    return {
      ...cmp,
      month27: capMonth(monthlyCost, Y['2027']),
      smooth27: smoothedMonthly(monthlyCost, Y['2027']),
      total: monthlyCost * 12,
    };
  }, [monthlyCost]);

  const oeLabel = days > 0 ? `${days} day${days === 1 ? '' : 's'}` : days === 0 ? 'Today' : 'Closed';

  return (
    <>
      <nav className="nav"><div className="wrap">
        <a className="brand" href="https://translatingpolicy.com">translating<span>.</span>policy</a>
        <span className="here">Medicare drug costs 2027</span>
      </div></nav>

      <header className="hero wrap">
        <p className="eyebrow">Part D open enrollment</p>
        <h1>Your drug cap rises to <em>$2,400</em> in January</h1>
        <p className="lede">
          Medicare's yearly limit on what you pay for prescriptions goes from $2,100 to $2,400, and the deductible from $615 to $700.
          At the same time, 15 brand drugs, including Ozempic, get negotiated prices. You have until December 7 to switch plans.
        </p>
        <div className="tiles">
          <div className="tile"><span className="k">Open enrollment closes Dec 7</span><div className="n">{oeLabel}</div></div>
          <div className="tile"><span className="k">2027 out-of-pocket cap</span><div className="n">{usd(Y['2027'].outOfPocketCap)}<small>was {usd(Y['2026'].outOfPocketCap)}</small></div></div>
        </div>
      </header>

      <main className="wrap">
        <section className="panel" aria-labelledby="calc-h">
          <h2 id="calc-h">What you would pay</h2>
          <p className="dim">Type the full monthly price of your prescriptions (what the pharmacy charges before insurance). Your plan's statement or Medicare Plan Finder shows it.</p>
          <div className="controls">
            <label className="field">
              <span>Monthly drug cost</span>
              <input type="number" min="0" step="10" inputMode="decimal" value={monthlyCost}
                onChange={(e) => setMonthlyCost(Math.max(0, Number(e.target.value) || 0))} />
            </label>
            <div className="presets" role="group" aria-label="Examples">
              {PRESETS.map((p) => (
                <button key={p.label} type="button" className={p.cost === monthlyCost ? 'on' : ''} onClick={() => setMonthlyCost(p.cost)}>
                  {p.label} <b>{usd(p.cost)}</b>
                </button>
              ))}
            </div>
          </div>

          <div className="results">
            <div className="stat"><span className="k">You pay in 2027</span><span className="v accent">{usd(r.y2027)}</span></div>
            <div className="stat"><span className="k">You paid in 2026</span><span className="v">{usd(r.y2026)}</span></div>
            <div className="stat"><span className="k">Change</span><span className={'v ' + (r.change > 0 ? 'up' : '')}>{r.change > 0 ? '+' : ''}{usd(r.change)}</span></div>
            <div className="stat"><span className="k">Hit the cap in</span><span className="v">{r.month27 ? monthName(r.month27) : 'Not this year'}</span></div>
          </div>

          <p className="say">
            {sentence(monthlyCost, r)}
          </p>

          <MonthChart monthlyCost={monthlyCost} years={Y} />
          <p className="note">If a big bill lands in January, the Medicare Prescription Payment Plan lets you spread it over the year: about {usd(r.smooth27, 2)} a month for this example. Ask your plan to enroll.</p>
        </section>

        <section className="panel" aria-labelledby="drug-h">
          <h2 id="drug-h">15 drugs get negotiated prices on Jan 1</h2>
          <p className="dim">Medicare negotiated these prices under the 2022 drug law. CMS estimates people with Part D pay {usd(drugsData.savings.outOfPocketSavings2027 / 1e6)} million less out of pocket in 2027. Your 25% share is figured on the lower price, so your coinsurance on these drugs drops too.</p>
          <DrugTable drugs={drugsData.drugs} />
        </section>

        <section className="panel" aria-labelledby="how-h">
          <h2 id="how-h">How the math works</h2>
          <ol className="steps">
            <li><b>Deductible:</b> you pay the full price until you have spent {usd(Y['2027'].deductible)} (2026: {usd(Y['2026'].deductible)}).</li>
            <li><b>Coverage:</b> then you pay 25% of each fill.</li>
            <li><b>Cap:</b> once you have paid {usd(Y['2027'].outOfPocketCap)}, you pay $0 for covered drugs the rest of the year. That happens at about {usd(capThreshold(Y['2027']))} in total drug cost.</li>
            <li><b>Insulin:</b> covered insulin stays at no more than {usd(benefit.insulinMonthlyCap)} a month.</li>
            <li><b>Premiums:</b> the average standalone drug plan premium is projected at {usd(Y['2027'].avgStandalonePremium, 2)} a month in 2027 (2026: {usd(Y['2026'].avgStandalonePremium, 2)}). Premiums are not counted toward the cap.</li>
          </ol>
          <p className="note">This is Medicare's standard benefit. Many plans use flat copays or a lower deductible, so check your own plan's numbers in Plan Finder before December 7. Extra Help enrollees pay much less.</p>
        </section>

        <section className="panel" aria-labelledby="src-h">
          <h2 id="src-h">Sources</h2>
          <ul className="sources">
            {sources.map((s) => (
              <li key={s.id}><a href={s.url} target="_blank" rel="noreferrer">{s.label}</a><span>{s.used}</span></li>
            ))}
          </ul>
          <p className="note">Figures as of {benefit.asOf}. The $2,400 cap is reported by AP and Kiplinger; the CMS rate announcement table is the primary source to confirm. Companion workbook: <a href="./medicare-drug-costs_sources.xlsx">medicare-drug-costs_sources.xlsx</a>.</p>
        </section>
      </main>
      <footer className="wrap foot">translating.policy · plain-language impact first, mechanics second</footer>
    </>
  );
}

function monthName(m) {
  return ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m - 1];
}

function sentence(cost, r) {
  if (cost === 0) return 'With no prescriptions you pay nothing toward the cap; only your premium.';
  if (r.y2027 >= Y['2027'].outOfPocketCap) {
    return `At ${usd(cost)} a month you hit the new cap in ${monthName(r.month27)}, so you pay ${usd(r.y2027)} for the year, ${usd(r.change)} more than this year's cap.`;
  }
  return `At ${usd(cost)} a month you pay about ${usd(r.y2027)} next year under the standard benefit, ${r.change >= 0 ? usd(r.change) + ' more' : usd(-r.change) + ' less'} than in 2026, mostly from the higher deductible.`;
}
