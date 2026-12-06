import * as d3 from 'd3';
import { usd } from '../lib/account.js';

const W = 720, H = 300, M = { t: 16, r: 92, b: 30, l: 64 };

export default function GrowthChart({ runs, deposits, pick }) {
  const all = runs.flatMap((r) => r.series);
  const x = d3.scaleLinear().domain(d3.extent(all, (d) => d.year)).range([M.l, W - M.r]);
  const y = d3.scaleLinear().domain([0, d3.max(all, (d) => d.value) || 1]).nice().range([H - M.b, M.t]);
  const line = d3.line().x((d) => x(d.year)).y((d) => y(d.value));
  const ticksX = x.ticks(6).filter(Number.isInteger);
  return (
    <figure className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Account balance by year under three return assumptions">
        {y.ticks(5).map((v) => (
          <g key={v}>
            <line x1={M.l} x2={W - M.r} y1={y(v)} y2={y(v)} className="grid" />
            <text x={M.l - 8} y={y(v)} dy="0.32em" textAnchor="end" className="axis">{usd(v)}</text>
          </g>
        ))}
        {ticksX.map((v) => <text key={v} x={x(v)} y={H - 8} textAnchor="middle" className="axis">{v}</text>)}
        <path d={line(deposits)} className="ln dep" />
        {runs.map((r) => {
          const end = r.series.at(-1);
          return (
            <g key={r.id}>
              <path d={line(r.series)} className={`ln s-${r.id}${r.id === pick ? ' on' : ''}`} />
              <text x={x(end.year) + 6} y={y(end.value)} dy="0.32em" className={`endlabel s-${r.id}`}>{usd(end.value)}</text>
            </g>
          );
        })}
      </svg>
      <figcaption>
        <span className="key s-high" /> 8% a year <span className="key s-mid" /> 6% <span className="key s-low" /> 4% <span className="key dep" /> money put in
      </figcaption>
    </figure>
  );
}
