import states from '../data/states.json';
import timeline from '../data/timeline.json';
import sources from '../data/sources.json';
import { formatDate } from '../lib/dates.js';

const UNKNOWNS = [
  'Whether additional states will receive federal delays or change their announced plans.',
  'Whether CMS appeals the Oct 29 court ruling, and whether a higher court pauses it.',
  'How the Nov 5 lawsuit by Oregon, Minnesota, New Mexico and Washington turns out.',
  'Which Tennessee TennCare members are covered, and what replaces Georgia Pathways after its waiver ends in 2026.',
  'How many people are enrolled in the adult group in each state. We plan to add federal enrollment data in the next version.',
];

export default function Sources() {
  return (
    <section id="sources" aria-labelledby="sources-h" className="mt-16">
      <h2 id="sources-h" className="h2">What we do not know yet</h2>
      <ul className="mt-4 max-w-3xl list-disc space-y-1 pl-5">
        {UNKNOWNS.map((u) => <li key={u}>{u}</li>)}
      </ul>

      <h2 className="h2 mt-12">Sources and method</h2>
      <p className="mt-2 max-w-3xl muted">
        Rules come from federal primary sources first: the CMS rule and fact sheet, the Federal Register, and CMS guidance letters. The December 11 state tally comes from public reports reviewed December 18. Alaska’s December 21 announcement is shown separately. Each state record includes its review date and source references. Disability exemption wording was checked against the statute on Nov 30, 2026.
      </p>
      <p className="mt-3">
        <a className="focus-ring font-semibold text-accent underline underline-offset-4"
          href={'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify({ states, timeline, sources }, null, 2))}
          download="medicaid-state-data.json">Download current states, timeline and sources (.json)</a>
        {!import.meta.env.VITE_NO_DOWNLOADS && (
          <a className="block mt-2 underline" href="medicaid-work-rule-countdown_sources.xlsx" download>
            Archived workbook (.xlsx) — excludes December updates
          </a>
        )}
      </p>
      <ol className="mt-6 space-y-3 text-sm">
        {sources.map((s) => (
          <li key={s.id} className="card p-3">
            <a className="font-semibold underline underline-offset-2" href={s.url} target="_blank" rel="noreferrer">{s.title}</a>
            <p className="muted">
              {s.publisher}, {s.date.length === 10 ? formatDate(s.date) : s.date} | {s.type}
            </p>
            <p className="mt-1">Used for: {s.usedFor}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
