import { useMemo } from 'react';
import * as d3 from 'd3';
import { fmtUsd } from './lib.js';

// Last winter vs this winter for every fuel in the chosen region (U.S. where EIA gives no regional figure).
export function FuelCompare({ rows, selected }) {
  const W = 640, rowH = 46, M = { t: 8, r: 70, b: 8, l: 110 };
  const H = M.t + M.b + rows.length * rowH;
  const x = useMemo(() => d3.scaleLinear().domain([0, d3.max(rows, (r) => Math.max(r.value, r.prior)) * 1.05]).range([M.l, W - M.r]), [rows]);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Expected winter heating bill by fuel, this winter compared with last winter">
      {rows.map((r, i) => {
        const y = M.t + i * rowH;
        const on = r.id === selected;
        const up = r.value > r.prior;
        return (
          <g key={r.id} opacity={on ? 1 : 0.62}>
            <text x={M.l - 10} y={y + 20} textAnchor="end" fill="var(--ink)" fontSize="13" fontFamily="var(--f-body)">{r.label}{r.scope === 'us' ? '*' : ''}</text>
            <rect x={M.l} y={y + 4} width={x(r.prior) - M.l} height={10} fill="var(--line)" />
            <rect x={M.l} y={y + 17} width={x(r.value) - M.l} height={16} fill={up ? 'var(--c-heat)' : 'var(--glow)'} stroke={on ? 'var(--ink)' : 'none'} />
            <text x={x(r.value) + 6} y={y + 30} fill="var(--ink)" fontSize="12" fontFamily="var(--f-mono)">{fmtUsd(r.value)}</text>
          </g>
        );
      })}
    </svg>
  );
}

export function MonthBars({ data }) {
  const W = 640, H = 200, M = { t: 18, r: 10, b: 26, l: 10 };
  const x = d3.scaleBand().domain(data.map((d) => d.month)).range([M.l, W - M.r]).padding(0.28);
  const y = d3.scaleLinear().domain([0, d3.max(data, (d) => d.value) * 1.15]).range([H - M.b, M.t]);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="U.S. average heating spending by month">
      <line x1={M.l} x2={W - M.r} y1={H - M.b} y2={H - M.b} stroke="var(--line)" />
      {data.map((d) => (
        <g key={d.month}>
          <rect x={x(d.month)} y={y(d.value)} width={x.bandwidth()} height={H - M.b - y(d.value)} fill="var(--c-heat)" opacity="0.85" />
          <text x={x(d.month) + x.bandwidth() / 2} y={y(d.value) - 5} textAnchor="middle" fill="var(--ink)" fontSize="12" fontFamily="var(--f-mono)">{fmtUsd(d.value)}</text>
          <text x={x(d.month) + x.bandwidth() / 2} y={H - 8} textAnchor="middle" fill="var(--ink-dim)" fontSize="12" fontFamily="var(--f-body)">{d.month}</text>
        </g>
      ))}
    </svg>
  );
}

export function LiheapBars({ positions }) {
  const W = 640, rowH = 40, M = { t: 6, r: 70, b: 6, l: 190 };
  const H = M.t + M.b + positions.length * rowH;
  const max = d3.max(positions, (p) => p.billions + p.extraBillions) * 1.05;
  const x = d3.scaleLinear().domain([0, max]).range([M.l, W - M.r]);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="LIHEAP funding levels proposed for fiscal 2027">
      {positions.map((p, i) => {
        const y = M.t + i * rowH;
        const total = p.billions + p.extraBillions;
        return (
          <g key={p.who}>
            <text x={M.l - 10} y={y + 22} textAnchor="end" fill="var(--ink)" fontSize="13" fontFamily="var(--f-body)">{p.who}</text>
            <rect x={M.l} y={y + 8} width={Math.max(0, x(p.billions) - M.l)} height={20} fill="var(--glow)" opacity="0.8" />
            {p.extraBillions > 0 && <rect x={x(p.billions)} y={y + 8} width={x(total) - x(p.billions)} height={20} fill="var(--c-heat)" />}
            <text x={Math.max(x(total), M.l) + 6} y={y + 23} fill="var(--ink)" fontSize="12" fontFamily="var(--f-mono)">{total === 0 ? '$0' : '$' + total.toFixed(3).replace(/0+$/, '').replace(/\.$/, '') + 'B'}</text>
          </g>
        );
      })}
    </svg>
  );
}
