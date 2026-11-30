import { useMemo, useState } from 'react';
import rules from './data/rules.json';
import { comparePlans, rapPct, usd } from './lib.js';
import PaymentChart from './PaymentChart.jsx';

const AS_OF = 'November 27, 2026';
const COHORTS = [
  { id: 'legacy', label: 'All my loans are from July 2014 to June 2026' },
  { id: 'pre2014', label: 'I had federal loans before July 2014' },
  { id: 'new', label: 'I borrowed or consolidated on or after July 1, 2026' },
];
const COLORS = { rap: 'var(--c-loan)', ibr: 'var(--glow)', standard: 'var(--ink-dim)', tiered: 'var(--ink-dim)' };

function Num({ label, value, onChange, step = 1000, min = 0, prefix }) {
  return (
    <label className="block">
      <span className="font-mono text-xs uppercase ink-dim">{label}</span>
      <div className="mt-1 flex items-center gap-2">
        {prefix && <span className="ink-dim">{prefix}</span>}
        <input className="w-full rounded px-3 py-2 text-lg" type="number" inputMode="decimal" min={min} step={step}
          value={value} onChange={(e) => onChange(Math.max(min, Number(e.target.value) || 0))} />
      </div>
    </label>
  );
}

export default function App() {
  const [agi, setAgi] = useState(55000);
  const [household, setHousehold] = useState(1);
  const [dependents, setDependents] = useState(0);
  const [region, setRegion] = useState('contiguous');
  const [balance, setBalance] = useState(38000);
  const [ratePct, setRatePct] = useState(6);
  const [cohort, setCohort] = useState('legacy');

  const input = { agi, householdSize: Math.max(household, dependents + 1), dependents, region, balance, rate: ratePct / 100, cohort };
  const r = useMemo(() => comparePlans(rules, input), [agi, household, dependents, region, balance, ratePct, cohort]);
  const lowest = r.plans.find((p) => p.id === r.lowest);

  return (
    <main className="mx-auto max-w-5xl px-4 pb-16 pt-8 sm:px-6">
      <header className="border-b rule pb-6">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-loan">translating.policy · student loans</p>
        <h1 className="mt-2 font-display text-3xl font-bold leading-tight sm:text-5xl">SAVE is over. What is your new student loan payment?</h1>
        <p className="mt-4 max-w-3xl text-lg">
          About {(rules.save.enrolled / 1e6).toFixed(1)} million borrowers were enrolled in SAVE, and most have paid nothing while it sat frozen in court.
          The 2025 tax and spending law ends SAVE. Servicers are now moving everyone to a new plan, and if you miss your deadline you are placed in a
          fixed {rules.save.defaultIfNoChoice.toLowerCase()}. Type your numbers to see what each plan would charge you.
        </p>
      </header>

      <section className="panel mt-8 rounded-lg p-5" aria-labelledby="you">
        <h2 id="you" className="font-display text-xl font-semibold">Your numbers</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Num label="Adjusted gross income (last tax return)" value={agi} onChange={setAgi} prefix="$" />
          <Num label="Total federal loan balance" value={balance} onChange={setBalance} prefix="$" />
          <Num label="Average interest rate (%)" value={ratePct} onChange={setRatePct} step={0.1} />
          <Num label="Household size (you included)" value={household} onChange={(v) => setHousehold(Math.max(1, v))} step={1} min={1} />
          <Num label="Dependents you claim" value={dependents} onChange={setDependents} step={1} />
          <label className="block">
            <span className="font-mono text-xs uppercase ink-dim">Where you live</span>
            <select className="mt-1 w-full rounded px-3 py-2 text-lg" value={region} onChange={(e) => setRegion(e.target.value)}>
              <option value="contiguous">48 states or D.C.</option>
              <option value="alaska">Alaska</option>
              <option value="hawaii">Hawaii</option>
            </select>
          </label>
        </div>
        <fieldset className="mt-5">
          <legend className="font-mono text-xs uppercase ink-dim">When you borrowed</legend>
          <div className="mt-2 grid gap-2">
            {COHORTS.map((c) => (
              <label key={c.id} className="flex items-center gap-2">
                <input type="radio" name="cohort" value={c.id} checked={cohort === c.id} onChange={() => setCohort(c.id)} />
                <span>{c.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </section>

      <section className="mt-8" aria-labelledby="result">
        <h2 id="result" className="font-display text-2xl font-semibold">
          Lowest estimate: <span style={{ color: COLORS[lowest.id] }}>{usd(lowest.monthly)} a month</span> on {lowest.name}
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {r.plans.map((p) => (
            <div key={p.id} className="panel rounded-lg p-4" style={{ borderColor: p.id === r.lowest ? COLORS[p.id] : undefined }}>
              <p className="font-mono text-xs uppercase ink-dim">{p.name}</p>
              <p className="mt-1 font-display text-3xl font-bold" style={{ color: COLORS[p.id] }}>{usd(p.monthly)}</p>
              <p className="text-sm ink-dim">per month · {usd(p.monthly * 12)} a year</p>
              <p className="mt-2 text-sm">{p.note}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm ink-dim">
          The lowest monthly payment is not always the cheapest loan overall: a longer plan can cost more in total, and forgiveness timelines differ.
          Payments on Tiered Standard do not count toward Public Service Loan Forgiveness.
        </p>
      </section>

      <section className="panel mt-8 rounded-lg p-5" aria-labelledby="curve">
        <h2 id="curve" className="font-display text-xl font-semibold">How the payment moves with income</h2>
        <p className="mt-1 ink-dim">
          RAP charges a flat share of your whole income, and the share jumps at every $10,000. At your income it is {(rapPct(rules, agi) * 100).toFixed(0)}%.
          IBR only counts income above 150% of the poverty line.
        </p>
        <PaymentChart rules={rules} input={input} colors={COLORS} />
      </section>

      <section className="mt-8 border-t rule pt-6" aria-labelledby="how">
        <h2 id="how" className="font-display text-xl font-semibold">How it works</h2>
        <ul className="mt-3 list-disc space-y-2 pl-6">
          <li><strong>RAP</strong>: 1% to 10% of your total adjusted gross income, depending on your bracket, divided by 12, minus $50 a month for each dependent. Never less than $10 a month. Any balance left after 30 years of payments is forgiven.</li>
          <li><strong>IBR</strong>: 10% (or 15% if you borrowed before July 2014) of income above 150% of the poverty line for your household, never more than the 10 year standard payment. Only for borrowers with no new loans after June 30, 2026.</li>
          <li><strong>Standard and Tiered Standard</strong>: fixed payments that pay the loan off over 10 years, or over 10 to 25 years by balance for the new tiered plan.</li>
          <li>If you borrow or consolidate on or after July 1, 2026, your only choices are RAP and Tiered Standard, for all your loans.</li>
        </ul>
        <p className="mt-4 text-sm ink-dim">
          Estimates only, for federal Direct Loans. Not included: Parent PLUS rules, FFEL loans, married filing jointly vs separately, RAP's principal match,
          PAYE and ICR (closing July 2028), and your servicer's exact deadline. Your servicer's number is the one that counts. Rules as of {AS_OF}.
          Sources: HHS 2026 poverty guidelines (Federal Register, Jan 15, 2026); U.S. Department of Education; National Consumer Law Center summary of the July 2026 changes.
          Full source list and method in the companion workbook.
        </p>
      </section>
    </main>
  );
}
