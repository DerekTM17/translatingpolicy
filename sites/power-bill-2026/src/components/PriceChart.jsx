import { useMemo } from 'react';
import * as d3 from 'd3';
import { cents, pct, yearAgoPrice } from '../lib/bill.js';

const W = 720, ROW = 15, M = { t: 24, r: 70, b: 10, l: 40 };

export default function PriceChart({ states, us, mode, selected, onPick }) {
  const rows = useMemo(() => {
    const r = states.map((s) => ({ ...s, ago: yearAgoPrice(s) }));
    return mode === 'change'
      ? r.sort((a, b) => b.yoyPct - a.yoyPct || a.name.localeCompare(b.name))
      : r.sort((a, b) => b.sep2026 - a.sep2026 || a.name.localeCompare(b.name));
  }, [states, mode]);
  const H = M.t + rows.length * ROW + M.b;
  const y = (i) => M.t + i * ROW;

  if (mode === 'change') {
    const ext = d3.max(rows, (r) => Math.abs(r.yoyPct));
    const x = d3.scaleLinear().domain([-ext, ext]).range([M.l + 30, W - M.r]);
    return (
      <figure className="chart">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="One-year change in residential electricity price by state, September 2025 to September 2026">
          <line x1={x(0)} x2={x(0)} y1={M.t - 6} y2={H - M.b} className="grid" />
          <line x1={x(us.yoyPct)} x2={x(us.yoyPct)} y1={M.t - 6} y2={H - M.b} className="ref us" />
          <text x={x(us.yoyPct)} y={M.t - 10} textAnchor="middle" className="reflabel us">U.S. {pct(us.yoyPct)}</text>
          {rows.map((r, i) => (
            <g key={r.code} className={'bar' + (r.code === selected ? ' sel' : '')} onClick={() => onPick(r.code)} style={{ cursor: 'pointer' }}>
              <title>{`${r.name}: ${pct(r.yoyPct)} (${cents(r.ago)} to ${cents(r.sep2026)})`}</title>
              <text x={M.l - 6} y={y(i) + ROW / 2} dy="0.32em" textAnchor="end" className="axis">{r.code}</text>
              <rect x={Math.min(x(0), x(r.yoyPct))} y={y(i) + 2} width={Math.abs(x(r.yoyPct) - x(0))} height={ROW - 4} className={r.yoyPct >= 0 ? 'bup' : 'bdown'} />
              <text x={r.yoyPct >= 0 ? x(r.yoyPct) + 4 : x(r.yoyPct) - 4} textAnchor={r.yoyPct >= 0 ? 'start' : 'end'} y={y(i) + ROW / 2} dy="0.32em" className="axis val">{pct(r.yoyPct)}</text>
            </g>
          ))}
        </svg>
        <figcaption><span className="key bup" /> higher than a year ago <span className="key bdown" /> lower · tap a bar to pick a state</figcaption>
      </figure>
    );
  }

  const x = d3.scaleLinear().domain([0, Math.ceil(d3.max(rows, (r) => r.sep2026))]).range([M.l, W - M.r]);
  return (
    <figure className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Residential electricity price by state, September 2026, highest to lowest">
        <line x1={x(us.sep2026)} x2={x(us.sep2026)} y1={M.t - 6} y2={H - M.b} className="ref us" />
        <text x={x(us.sep2026)} y={M.t - 10} textAnchor="middle" className="reflabel us">U.S. {cents(us.sep2026)}</text>
        {rows.map((r, i) => (
          <g key={r.code} className={'bar' + (r.code === selected ? ' sel' : '')} onClick={() => onPick(r.code)} style={{ cursor: 'pointer' }}>
            <title>{`${r.name}: ${cents(r.sep2026)} per kWh, ${pct(r.yoyPct)} from a year ago`}</title>
            <text x={M.l - 6} y={y(i) + ROW / 2} dy="0.32em" textAnchor="end" className="axis">{r.code}</text>
            <rect x={x(0)} y={y(i) + 2} width={x(r.sep2026) - x(0)} height={ROW - 4} className="b26" />
            <line x1={x(r.ago)} x2={x(r.ago)} y1={y(i) + 1} y2={y(i) + ROW - 1} className="tick25" />
            <text x={x(r.sep2026) + 4} y={y(i) + ROW / 2} dy="0.32em" className="axis val">{cents(r.sep2026)}</text>
          </g>
        ))}
      </svg>
      <figcaption><span className="key b26" /> September 2026 <span className="key tick25" /> September 2025 · tap a bar to pick a state</figcaption>
    </figure>
  );
}
