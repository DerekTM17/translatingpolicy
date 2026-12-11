import { useState } from 'react';
import limits from './data/limits.json';
import LimitBar from './components/LimitBar.jsx';
import { plan, iraLimit, workplaceLimit, rothIraStatus, mayGetSaversCredit, usd, STATUS_LABELS, ageBand } from './lib.js';

const PERIODS = [
  { v: 52, l: 'Weekly (52)' },
  { v: 26, l: 'Every two weeks (26)' },
  { v: 24, l: 'Twice a month (24)' },
  { v: 12, l: 'Monthly (12)' },
];
const ROTH_TEXT = { full: 'You can put in the full amount.', partial: 'You can put in a reduced amount.', none: 'You cannot put money straight into a Roth IRA.' };

export default function App() {
  const [age, setAge] = useState(40);
  const [periods, setPeriods] = useState(26);
  const [perCheck, setPerCheck] = useState(Math.round((24500 / 26) * 100) / 100);
  const [status, setStatus] = useState('single');
  const [income, setIncome] = useState(75000);

  const p = plan(limits, { age, periods, perCheck: Number(perCheck) || 0 });
  const lim26 = workplaceLimit(limits, age, '2026');
  const band = ageBand(age);
  const roth = rothIraStatus(limits, status, Number(income) || 0);
  const savers = mayGetSaversCredit(limits, status, Number(income) || 0);

  return (
    <main className="mx-auto max-w-4xl px-4 pb-16">
      <header className="pt-14 pb-8">
        <p className="lbl">translating.policy / savings limits</p>
        <h1 className="display text-4xl md:text-5xl font-bold leading-tight mt-3">
          Your 401(k) can take <span className="accent">$1,000 more</span> in 2027
        </h1>
        <p className="dim text-lg mt-4 max-w-2xl">
          On January 1 the limit rises from $24,500 to $25,500. If you maxed out this year, your paycheck setting will leave
          you $1,000 short unless you change it. At 26 paychecks that is $38.46 more per check. The IRA limit stays at $7,500.
        </p>
      </header>

      <section className="panel p-5 grid gap-4 md:grid-cols-3" aria-label="Your numbers">
        <label className="grid gap-1"><span className="lbl">Your age at the end of 2027</span>
          <input className="field" type="number" min="18" max="100" value={age} onChange={(e) => setAge(Number(e.target.value))} /></label>
        <label className="grid gap-1"><span className="lbl">How often you are paid</span>
          <select className="field" value={periods} onChange={(e) => setPeriods(Number(e.target.value))}>
            {PERIODS.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}
          </select></label>
        <label className="grid gap-1"><span className="lbl">You put in per paycheck now ($)</span>
          <input className="field" type="number" min="0" step="0.01" value={perCheck} onChange={(e) => setPerCheck(e.target.value)} /></label>
      </section>

      <section className="panel p-5 mt-4" aria-live="polite">
        <p className="lbl">Your 2027 workplace plan</p>
        <p className="display text-2xl mt-2">
          Your limit is <span className="accent">{usd(p.limit)}</span>
          {band === '50plus' && <span className="dim text-base"> (includes the {usd(limits.workplace.catchUp50['2027'])} catch-up for 50 and older)</span>}
          {band === '60to63' && <span className="dim text-base"> (includes the {usd(limits.workplace.catchUp60to63['2027'])} catch-up for ages 60 to 63)</span>}
        </p>
        <p className="mt-2">At your current setting you would put in {usd(p.planned)} in 2027.</p>
        {p.room > 0 && <p className="mt-1">To max out, raise each paycheck by <strong className="accent">{usd(p.extraPerCheckToMax, true)}</strong>, to {usd(p.maxPerCheck, true)}.</p>}
        {p.over > 0 && <p className="mt-1">That is {usd(p.over)} over the limit. Most plans stop contributions when you reach it.</p>}
        {p.room === 0 && p.over === 0 && <p className="mt-1">You are exactly at the limit.</p>}
        <div className="mt-4"><LimitBar planned={p.planned} limit={p.limit} limit2026={lim26} /></div>
        {lim26 == null && <p className="dim text-sm mt-1">The IRS release does not give the 2026 figure for ages 60 to 63, so it is not shown.</p>}
      </section>

      <section className="panel p-5 mt-4 grid gap-4 md:grid-cols-2">
        <label className="grid gap-1"><span className="lbl">Filing status</span>
          <select className="field" value={status} onChange={(e) => setStatus(e.target.value)}>
            {Object.entries(STATUS_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select></label>
        <label className="grid gap-1"><span className="lbl">Household income (modified AGI, $)</span>
          <input className="field" type="number" min="0" step="1000" value={income} onChange={(e) => setIncome(e.target.value)} /></label>
        <div>
          <p className="lbl">IRA</p>
          <p>Your 2027 IRA limit is <strong className="accent">{usd(iraLimit(limits, age))}</strong>, the same as 2026.</p>
        </div>
        <div>
          <p className="lbl">Roth IRA</p>
          <p>{ROTH_TEXT[roth]} <span className="dim">2027 phase-out for {STATUS_LABELS[status].toLowerCase()}: {usd(limits.rothIraPhaseOut2027[status][0])} to {usd(limits.rothIraPhaseOut2027[status][1])}.</span></p>
        </div>
        <div className="md:col-span-2">
          <p className="lbl">Saver's credit</p>
          <p>{savers
            ? `At this income you may qualify for the saver's credit, a tax credit for putting money in a retirement account. The 2027 ceiling for your status is ${usd(limits.saversCreditIncomeLimit2027[status])}.`
            : `Above the 2027 saver's credit ceiling of ${usd(limits.saversCreditIncomeLimit2027[status])} for your status.`}</p>
        </div>
      </section>

      <section className="mt-8 dim text-sm">
        <p className="lbl">How this works</p>
        <p className="mt-2">Every limit comes from the IRS release of {limits.source.released} (Notice 2026-66). The limit covers your own paycheck contributions; employer matches count toward a separate, higher limit not shown here. "Age at the end of 2027" is the age the catch-up rules use. This page does not estimate taxes, and it does not cover the rule that sends some higher earners' catch-up money into a Roth account.</p>
        <p className="mt-2">Source: <a className="src" href={limits.source.url}>{limits.source.title}</a>. Checked {limits.source.checked}.</p>
      </section>
    </main>
  );
}
