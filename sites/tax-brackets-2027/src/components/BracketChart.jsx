import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { bracketsFor } from '../lib/tax.js';

// Two stacked bars: how this taxable income fills each bracket in 2026 and in 2027.
export default function BracketChart({ data, status, rows }) {
  const ref = useRef(null);
  useEffect(() => {
    const W = 720, H = 190, m = { t: 14, r: 16, b: 34, l: 54 };
    const svg = d3.select(ref.current).attr('viewBox', `0 0 ${W} ${H}`);
    svg.selectAll('*').remove();
    const maxX = Math.max(1000, ...rows.map((r) => r.taxable)) * 1.04;
    const x = d3.scaleLinear().domain([0, maxX]).range([m.l, W - m.r]);
    const y = d3.scaleBand().domain(rows.map((r) => r.year)).range([m.t, H - m.b]).padding(0.32);
    const color = d3.scaleOrdinal().domain(data.rates).range(['#0b3550', '#0e5378', '#1373a3', '#ffb830', '#ff8a3d', '#ff6a00', '#ff4a5a']);

    svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - m.b})`)
      .call(d3.axisBottom(x).ticks(5).tickFormat((v) => `$${d3.format('~s')(v)}`))
      .call((g) => g.select('.domain').remove());
    svg.append('g').attr('class', 'axis').attr('transform', `translate(${m.l - 6},0)`)
      .call(d3.axisLeft(y).tickSize(0)).call((g) => g.select('.domain').remove());

    for (const r of rows) {
      const segs = bracketsFor(data, r.year, status)
        .filter((b) => r.taxable > b.from)
        .map((b) => ({ ...b, end: Math.min(r.taxable, b.to) }));
      const g = svg.append('g');
      g.selectAll('rect').data(segs).join('rect')
        .attr('x', (d) => x(d.from)).attr('width', (d) => Math.max(0, x(d.end) - x(d.from)))
        .attr('y', y(r.year)).attr('height', y.bandwidth()).attr('fill', (d) => color(d.rate))
        .attr('stroke', '#010509').attr('stroke-width', 1)
        .append('title').text((d) => `${Math.round(d.rate * 100)}% on $${d3.format(',')(Math.round(d.from))} to $${d3.format(',')(Math.round(d.end))}`);
      g.selectAll('text').data(segs.filter((d) => x(d.end) - x(d.from) > 34)).join('text')
        .attr('class', 'seglabel').attr('x', (d) => (x(d.from) + x(d.end)) / 2).attr('y', y(r.year) + y.bandwidth() / 2 + 4)
        .attr('text-anchor', 'middle').text((d) => `${Math.round(d.rate * 100)}%`);
    }
  }, [data, status, rows]);
  return (
    <figure className="chart">
      <svg ref={ref} role="img" aria-label="Taxable income split into tax brackets, 2026 versus 2027" />
      <figcaption>Each bar is your taxable income (income minus the standard deduction), split by the rate each slice is taxed at. Hover a slice for its range.</figcaption>
    </figure>
  );
}
