import { useState } from 'react';
import limits from './data/limits.json';
import HeldChart from './components/HeldChart.jsx';
import { testFor, withheld, checksHeld, changeFrom2026, earningsThatWipeOut, extraPayrollTax, usd, MONTHS } from './lib.js';

export default function App() {
  const [birthYear, setBirthYear] = useState(1963);
  const [fraMonth, setFraMonth] = useState(8); // month (1 to 12) of 67th birthday, for those born in 1960
  const [earnings, setEarnings] = useState(40000);
  const [benefit, setBenefit] = useState(1500);
  const [wages, setWages] = useState(200000);

  const kind = testFor(Number(birthYear));
  const monthsPayable = kind === 'fraYear' ? Math.max(0, fraMonth - 1) : 12;
  const held = withheld(limits, { kind, earnings });
  const { checks, overHeld } = checksHeld(held, benefit, monthsPayable);
  const saved = changeFrom2026(limits, { kind, earnings });
  const wipe = earningsThatWipeOut(limits, { kind, monthlyBenefit: Number(benefit) || 0, monthsPayable });
  const t = kind === 'fraYear' ? limits.earningsTest.fraYear : limits.earningsTest.underFra;

  return (
    <main className="mx-auto max-w-4xl px-4 pb-16">
      <header className="pt-14 pb-8">
        <p className="lbl">translating.policy / working on social security</p>
        <h1 className="display text-4xl md:text-5xl font-bold leading-tight mt-3">
          Took Social Security early and still working? Earn over <span className="accent">$25,560</span> in 2027 and some checks stop
        </h1>
        <p className="dim text-lg mt-4 max-w-2xl">
          Under full retirement age, Social Security holds back $1 of your benefit for every $2 you earn over the limit.
          Earn $40,000 in 2027 and that is $7,220 held back. For people born in 1960, 2027 is the year they reach full
          retirement age of 67, the last step of a change Congress made in 1983, and the test loosens to $1 for every $3
          over $67,920.
        </p>
      </header>

      <section className="panel p-5 grid gap-4 md:grid-cols-4" aria-label="Your numbers">
        <label className="grid gap-1"><span className="lbl">Year you were born</span>
          <input className="field" type="number" min="1940" max="1970" value={birthYear} onChange={(e) => setBirthYear(Number(e.target.value))} /></label>
        {kind === 'fraYear' && (
          <label className="grid gap-1"><span className="lbl">Month you turn 67</span>
            <select className="field" value={fraMonth} onChange={(e) => setFraMonth(Number(e.target.value))}>
              {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
            </select></label>
        )}
        <label className="grid gap-1"><span className="lbl">{kind === 'fraYear' ? 'Earnings before that month ($)' : 'Your 2027 earnings ($)'}</span>
          <input className="field" type="number" min="0" step="1000" value={earnings} onChange={(e) => setEarnings(Number(e.target.value) || 0)} /></label>
        <label className="grid gap-1"><span className="lbl">Your monthly benefit ($)</span>
          <input className="field" type="number" min="0" step="50" value={benefit} onChange={(e) => setBenefit(Number(e.target.value) || 0)} /></label>
      </section>

      <section className="panel p-5 mt-4" aria-live="polite">
        <p className="lbl">Your 2027 result</p>
        {kind === 'none' ? (
          <p className="display text-2xl mt-2">You are past full retirement age, so <span className="accent">nothing is held back</span>, however much you earn.</p>
        ) : (
          <>
            <p className="display text-2xl mt-2">
              Social Security holds back <span className="accent">{usd(held)}</span>
              {checks > 0 && <>, about <span className="accent">{checks} monthly {checks === 1 ? 'check' : 'checks'}</span></>}.
            </p>
            <p className="mt-2">
              {kind === 'under'
                ? `You are under full retirement age all year: $1 held back for every $2 over ${usd(t['2027'])}.`
                : `You turn 67 in ${MONTHS[fraMonth - 1]}: $1 held back for every $3 over ${usd(t['2027'])}, counting only earnings before ${MONTHS[fraMonth - 1]}. From ${MONTHS[fraMonth - 1]} on, no limit.`}
            </p>
            {held === 0 && <p className="mt-1">You are under the limit, so your checks are not affected.</p>}
            {overHeld > 0 && <p className="mt-1 dim">SSA holds whole checks from the start of the year, so it would hold {usd(overHeld)} more than owed and pay that back the next year.</p>}
            {saved > 0 && <p className="mt-1">Because the limit rose, that is <strong className="accent">{usd(saved)} less</strong> than the same pay would have cost under the 2026 limit.</p>}
            {wipe != null && monthsPayable > 0 && <p className="mt-1 dim">At {usd(wipe)} or more, every check you could get this year is held back.</p>}
            <p className="mt-3">Held back is not lost. When you reach full retirement age, SSA raises your monthly benefit to credit the months it held back.</p>
          </>
        )}
        {kind !== 'none' && <div className="mt-4"><HeldChart limits={limits} kind={kind} earnings={Number(earnings) || 0} annualBenefit={(Number(benefit) || 0) * monthsPayable} /></div>}
      </section>

      <section className="panel p-5 mt-4 grid gap-4 md:grid-cols-2">
        <div>
          <p className="lbl">Also changing Jan 1: the payroll tax cap</p>
          <p className="mt-1">Social Security tax (6.2% for employees) now applies to wages up to {usd(limits.taxMax['2027'])}, up from {usd(limits.taxMax['2026'])}.</p>
          <label className="grid gap-1 mt-2"><span className="lbl">Your 2027 wages ($)</span>
            <input className="field" type="number" min="0" step="1000" value={wages} onChange={(e) => setWages(Number(e.target.value) || 0)} /></label>
          <p className="mt-2">You pay <strong className="accent">{usd(extraPayrollTax(limits, wages), true)}</strong> more in Social Security tax in 2027.</p>
        </div>
        <div>
          <p className="lbl">On disability benefits and working?</p>
          <p className="mt-1">The SSDI work limit (substantial gainful activity) rises to {usd(limits.sgaMonthly.nonBlind['2027'])} a month, or {usd(limits.sgaMonthly.blind['2027'])} if you are blind. SSDI has its own rules; this calculator does not cover them.</p>
        </div>
      </section>

      <footer className="mt-8 dim text-sm grid gap-2">
        <p>What counts: wages and net self-employment income. Pensions, investment income, interest and other government benefits do not count. A special monthly rule can apply in your first year of retirement; this v1 uses the yearly rule only.</p>
        <p>Sources: <a className="src" href={limits.source.url}>SSA 2027 fact sheet</a>, <a className="src" href={limits.source.rulesUrl}>SSA earnings test rules</a>, <a className="src" href={limits.source.fraUrl}>SSA full retirement age</a>. Checked {limits.source.checked}. Estimates only; SSA decides your actual amount.</p>
      </footer>
    </main>
  );
}
