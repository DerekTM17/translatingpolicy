import { useState } from 'react';
import { discountPct, usd } from '../lib/benefit.js';

export default function DrugTable({ drugs }) {
  const [sort, setSort] = useState('discount');
  const rows = [...drugs].sort((p, q) =>
    sort === 'discount' ? discountPct(q) - discountPct(p) : sort === 'name' ? p.name.localeCompare(q.name) : q.list - p.list);
  return (
    <>
      <div className="sorter" role="group" aria-label="Sort">
        {[['discount', 'Biggest cut'], ['list', 'Highest price'], ['name', 'A to Z']].map(([k, l]) => (
          <button key={k} type="button" className={sort === k ? 'on' : ''} onClick={() => setSort(k)}>{l}</button>
        ))}
      </div>
      <ul className="drugs">
        {rows.map((d) => {
          const pct = discountPct(d);
          return (
            <li key={d.name}>
              <div className="dn"><b>{d.name}</b><span>{d.treats}</span></div>
              <div className="bar" aria-hidden="true"><i style={{ width: `${(d.negotiated / d.list) * 100}%` }} /></div>
              <div className="dp"><s>{usd(d.list)}</s> <b>{usd(d.negotiated)}</b> <em>-{pct}%</em></div>
            </li>
          );
        })}
      </ul>
      <p className="note">30-day supply. List price is the 2024 wholesale price; the negotiated price applies in Medicare from Jan 1, 2027.</p>
    </>
  );
}
