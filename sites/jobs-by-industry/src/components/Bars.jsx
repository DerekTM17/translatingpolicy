import { useMemo } from 'react';
import * as d3 from 'd3';
import { fmtJobs } from '../lib.js';

// Diverging horizontal bars: November job change by industry. Click a bar to pick that industry.
export default function Bars({ rows, selected, onSelect }) {
  const rowH = 30;
  const width = 760;
  const labelW = 250;
  const valueW = 70;
  const height = rows.length * rowH + 10;
  const x = useMemo(() => {
    const max = d3.max(rows, (r) => Math.abs(r.monthK)) || 1;
    return d3.scaleLinear().domain([-max, max]).range([labelW, width - valueW]).nice();
  }, [rows]);
  const zero = x(0);

  return (
    <div className="bars">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="November job change by industry">
        <line className="zero" x1={zero} x2={zero} y1={0} y2={height} />
        {rows.map((r, i) => {
          const y = i * rowH + 5;
          const x0 = Math.min(zero, x(r.monthK));
          const w = Math.max(1, Math.abs(x(r.monthK) - zero));
          const cls = `${r.monthK >= 0 ? 'up' : 'down'}${r.id === selected ? ' sel' : ''}`;
          return (
            <g key={r.id} className={`bar ${cls}`} onClick={() => onSelect(r.id)} tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onSelect(r.id); }}>
              <title>{`${r.name}: ${fmtJobs(r.monthK)} jobs in November`}</title>
              <text className="lab" x={labelW - 10} y={y + rowH / 2} dy="0.35em" textAnchor="end">{r.name}</text>
              <rect x={x0} y={y + 6} width={w} height={rowH - 12} />
              <text className="val" x={r.monthK >= 0 ? x0 + w + 6 : x0 - 6} y={y + rowH / 2} dy="0.35em"
                textAnchor={r.monthK >= 0 ? 'start' : 'end'}>{fmtJobs(r.monthK)}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
