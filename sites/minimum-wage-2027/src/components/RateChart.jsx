import { useMemo } from 'react';
import * as d3 from 'd3';
import { effective, usd } from '../lib/wage.js';

const W = 720, ROW = 15, M = { t: 24, r: 64, b: 10, l: 40 };

export default function RateChart({ states, federal, fedToday, selected, onPick }) {
  const rows = useMemo(
    () => [...states].map((s) => ({ ...s, e26: effective(s.state2026, federal.rate), e27: effective(s.state2027, federal.rate) }))
      .sort((a, b) => b.e27 - a.e27 || a.name.localeCompare(b.name)),
    [states, federal],
  );
  const H = M.t + rows.length * ROW + M.b;
  const x = d3.scaleLinear().domain([0, Math.ceil(d3.max(rows, (r) => r.e27))]).range([M.l, W - M.r]);
  const y = (i) => M.t + i * ROW;
  return (
    <figure className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Minimum wage on January 1, 2027 by state, highest to lowest">
        {[federal.rate, fedToday].map((v, i) => (
          <g key={v}>
            <line x1={x(v)} x2={x(v)} y1={M.t - 6} y2={H - M.b} className={i ? 'ref today' : 'ref fed'} />
            <text x={x(v)} y={M.t - 10} textAnchor="middle" className={i ? 'reflabel today' : 'reflabel fed'}>
              {i ? `$7.25 in 2026 dollars ${usd(v, 2)}` : 'Federal $7.25'}
            </text>
          </g>
        ))}
        {rows.map((r, i) => (
          <g key={r.code} className={'bar' + (r.code === selected ? ' sel' : '')} onClick={() => onPick(r.code)} style={{ cursor: 'pointer' }}>
            <title>{`${r.name}: ${usd(r.e26, 2)} in 2026, ${usd(r.e27, 2)} on Jan 1, 2027`}</title>
            <text x={M.l - 6} y={y(i) + ROW / 2} dy="0.32em" textAnchor="end" className="axis">{r.code}</text>
            <rect x={x(0)} y={y(i) + 2} width={x(r.e26) - x(0)} height={ROW - 4} className="b26" />
            {r.e27 > r.e26 && <rect x={x(r.e26)} y={y(i) + 2} width={x(r.e27) - x(r.e26)} height={ROW - 4} className="b27" />}
            <text x={x(r.e27) + 4} y={y(i) + ROW / 2} dy="0.32em" className="axis val">{usd(r.e27, 2)}</text>
          </g>
        ))}
      </svg>
      <figcaption><span className="key b26" /> 2026 rate <span className="key b27" /> raise on Jan 1, 2027 · tap a bar to pick a state</figcaption>
    </figure>
  );
}
