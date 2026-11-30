import { useMemo } from 'react';
import * as d3 from 'd3';
import { monthly, usd } from '../lib/benefit.js';

const W = 720, H = 280, M = { t: 16, r: 16, b: 34, l: 56 };
const MONTHS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];

export default function MonthChart({ monthlyCost, years }) {
  const { a, b, x, y, ticks } = useMemo(() => {
    const a = monthly(monthlyCost, years['2026']);
    const b = monthly(monthlyCost, years['2027']);
    const x = d3.scaleLinear().domain([0, 12]).range([M.l, W - M.r]);
    const top = Math.max(100, years['2027'].outOfPocketCap * 1.08, d3.max(b, (d) => d.cumulative) * 1.08);
    const y = d3.scaleLinear().domain([0, top]).nice().range([H - M.b, M.t]);
    return { a, b, x, y, ticks: y.ticks(5) };
  }, [monthlyCost, years]);

  const line = (rows) => d3.line().x((d) => x(d.month)).y((d) => y(d.cumulative)).curve(d3.curveStepAfter)([{ month: 0, cumulative: 0 }, ...rows]);

  return (
    <figure className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Cumulative out-of-pocket by month, 2026 rules versus 2027 rules">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={M.l} x2={W - M.r} y1={y(t)} y2={y(t)} className="grid" />
            <text x={M.l - 8} y={y(t)} dy="0.32em" textAnchor="end" className="axis">{usd(t)}</text>
          </g>
        ))}
        {MONTHS.map((m, i) => (
          <text key={i} x={x(i + 0.5)} y={H - 12} textAnchor="middle" className="axis">{m}</text>
        ))}
        {['2026', '2027'].map((yr) => (
          <g key={yr}>
            <line x1={M.l} x2={W - M.r} y1={y(years[yr].outOfPocketCap)} y2={y(years[yr].outOfPocketCap)} className={'cap c' + yr} />
            <text x={W - M.r} y={y(years[yr].outOfPocketCap) - 6} textAnchor="end" className={'caplabel c' + yr}>{yr} cap {usd(years[yr].outOfPocketCap)}</text>
          </g>
        ))}
        <path d={line(a)} className="ln c2026" />
        <path d={line(b)} className="ln c2027" />
      </svg>
      <figcaption><span className="key c2026" /> 2026 rules <span className="key c2027" /> 2027 rules · running total you pay, standard benefit</figcaption>
    </figure>
  );
}
