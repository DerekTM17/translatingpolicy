import { useEffect, useRef } from 'react';
import * as d3 from 'd3';

// One row per deduction: the dashed box is the most it can be for this filing status, the filled bar is what you get.
export default function DeductionChart({ rows }) {
  const ref = useRef(null);
  useEffect(() => {
    const W = 720, rowH = 44, m = { t: 8, r: 120, b: 30, l: 150 };
    const H = m.t + m.b + rowH * rows.length;
    const svg = d3.select(ref.current).attr('viewBox', `0 0 ${W} ${H}`);
    svg.selectAll('*').remove();
    const maxX = Math.max(1000, ...rows.map((r) => Math.max(r.cap || 0, r.amount)));
    const x = d3.scaleLinear().domain([0, maxX]).range([m.l, W - m.r]);
    const y = d3.scaleBand().domain(rows.map((r) => r.label)).range([m.t, H - m.b]).padding(0.3);
    svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${H - m.b})`)
      .call(d3.axisBottom(x).ticks(5).tickFormat((v) => `$${d3.format('~s')(v)}`))
      .call((g) => g.select('.domain').remove());
    svg.append('g').attr('class', 'axis').attr('transform', `translate(${m.l - 8},0)`)
      .call(d3.axisLeft(y).tickSize(0)).call((g) => g.select('.domain').remove());
    const g = svg.append('g');
    g.selectAll('rect.bar-cap').data(rows.filter((r) => r.cap)).join('rect').attr('class', 'bar-cap')
      .attr('x', x(0)).attr('y', (r) => y(r.label)).attr('height', y.bandwidth())
      .attr('width', (r) => x(r.cap) - x(0));
    g.selectAll('rect.bar-got').data(rows).join('rect').attr('class', 'bar-got')
      .attr('x', x(0)).attr('y', (r) => y(r.label) + y.bandwidth() * 0.2).attr('height', y.bandwidth() * 0.6)
      .attr('width', (r) => Math.max(0, x(r.amount) - x(0)))
      .append('title').text((r) => `${r.label}: $${d3.format(',')(Math.round(r.amount))} deducted, saves $${d3.format(',')(Math.round(r.saved))}`);
    g.selectAll('text.barlabel').data(rows).join('text').attr('class', 'barlabel')
      .attr('x', W - m.r + 8).attr('y', (r) => y(r.label) + y.bandwidth() / 2 + 4)
      .text((r) => `saves $${d3.format(',')(Math.round(r.saved))}`);
  }, [rows]);
  return (
    <figure className="chart">
      <svg ref={ref} role="img" aria-label="Each new deduction: the most it can be, what you can claim, and the tax it saves" />
      <figcaption>Dashed box: the most each deduction can be for your filing status. Solid bar: what you can claim. Right: federal income tax it saves on its own.</figcaption>
    </figure>
  );
}
