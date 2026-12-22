import { useSyncExternalStore } from 'react';
import Countdown from './components/Countdown.jsx';
import Checker from './components/Checker.jsx';
import StateMap from './components/StateMap.jsx';
import Timeline from './components/Timeline.jsx';
import Mechanics from './components/Mechanics.jsx';
import Sources from './components/Sources.jsx';
import { localDayKey, subscribeToLocalDay } from './lib/dates.js';

export default function App() {
  const today = useSyncExternalStore(subscribeToLocalDay, localDayKey);
  return (
    <>
      <header className="nav">
        <div className="wrap">
          <a href="https://translatingpolicy.com" className="brand focus-ring">Translating<span>/</span>Policy</a>
          <nav aria-label="Sections">
            <ul>
              <li><a href="#checker">Checker</a></li>
              <li><a href="#states">States</a></li>
              <li className="hide-sm"><a href="#timeline">Timeline</a></li>
              <li><a href="#sources">Sources</a></li>
            </ul>
          </nav>
        </div>
      </header>

      <div className="wrap pb-20">
      <main>
        <section className="pt-12">
          <p className="eyebrow">Medicaid work rule countdown</p>
          <h1 className="hero-h1">
            Alaska has approval to delay checks until July 1, 2027. January 1 is the federal Medicaid work rule deadline for certain adults in <em>43 states and DC</em>.
          </h1>
          <p className="lede">
            Certain adults ages 19 to 64 in the expansion or covered waiver groups must meet qualifying activity, education or income requirements unless excluded. Thirty states and DC have announced a grace period through June 30, 2027. January 1 is not an automatic coverage-loss date.
          </p>
          <p className="label muted mt-4">Federal guidance and public state decisions reviewed Dec 18, 2026 · Alaska updated Dec 22, 2026 · Not legal advice</p>
          <Countdown today={today} />
          <p className="mt-4 max-w-2xl text-sm muted">On December 16, CMS published a <a className="underline" href="https://www.medicaid.gov/resources-for-states/downloads/magi-verification-plan-supplement-ce.pdf" target="_blank" rel="noreferrer">verification plan supplement</a>. States must use available reliable data as far as possible before asking for documentation. Follow your state’s notices and contact its Medicaid agency about your eligibility or exceptions.</p>
        </section>

        <Checker today={today} />
        <StateMap />
        <Timeline today={today} />
        <Mechanics />
        <Sources />
      </main>

      <footer className="mt-16 border-t rule pt-6 font-mono text-xs muted">
        <p>
          Built by <a className="underline" href="https://translatingpolicy.com">translating.policy</a>. Updated Dec 22, 2026. This page explains public rules in plain language. It is not legal advice and does not store anything you enter.
        </p>
      </footer>
      </div>
    </>
  );
}
