import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { withheld, usd } from '../lib.js';

// Dollars held back (y) for each level of earnings (x), 2027 limit (solid) vs 2026 limit (dashed), with your point.
export default function HeldChart({ limits, kind, earnings, annualBenefit }) {
  const ref = useRef(null);
  useEffect(() => {
    const svg = d3.select(ref.current);
    svg.selectAll('*').remove();
    const W = 640, H = 260, m = { t: 16, r: 16, b: 40, l: 64 };
    const xMax = Math.max(kind === 'fraYear' ? 140000 : 90000, earnings * 1.15);
    const x = d3.scaleLinear([0, xMax], [m.l, W - m.r]);
    const cap = (v) => (annualBenefit > 0 ? Math.min(v, annualBenefit) : v);
    const pts = (year) => d3.range(0, xMax + 1, xMax / 120).map((e) => [e, cap(withheld(limits, { kind, earnings: e, year }))]);
    const yMax = Math.max(1000, d3.max(pts('2026'), (d) => d[1]));
    const y = d3.scaleLinear([0, yMax], [H - m.b, m.t]).nice();
    const css = getComputedStyle(document.documentElement);
    const ink = css.getPropertyValue('--ink-dim').trim() || '#8aa';
    const acc = css.getPropertyValue('--c-state').trim() || '#3c9';
    svg.attr('viewBox', `0 0 ${W} ${H}`);
    svg.append('g').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(6).tickFormat((d) => `$${d / 1000}k`)).attr('color', ink);
    svg.append('g').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5).tickFormat((d) => usd(d))).attr('color', ink);
    const line = d3.line().x((d) => x(d[0])).y((d) => y(d[1]));
    svg.append('path').datum(pts('2026')).attr('d', line).attr('fill', 'none').attr('stroke', ink).attr('stroke-dasharray', '4 4').attr('stroke-width', 1.5);
    svg.append('path').datum(pts('2027')).attr('d', line).attr('fill', 'none').attr('stroke', acc).attr('stroke-width', 2.5);
    const yv = cap(withheld(limits, { kind, earnings }));
    svg.append('circle').attr('cx', x(Math.min(earnings, xMax))).attr('cy', y(yv)).attr('r', 6).attr('fill', acc);
    svg.append('text').attr('x', W / 2).attr('y', H - 4).attr('text-anchor', 'middle').attr('fill', ink).attr('font-size', 11).text('Earnings that count for 2027');
  }, [limits, kind, earnings, annualBenefit]);
  return (
    <figure>
      <svg ref={ref} role="img" aria-label="Dollars held back by earnings, 2027 limit compared with 2026 limit" className="w-full h-auto" />
      <figcaption className="dim text-sm mt-1">Solid line: 2027 limit. Dashed line: 2026 limit. Dot: you. Capped at a full year of your benefit.</figcaption>
    </figure>
  );
}
