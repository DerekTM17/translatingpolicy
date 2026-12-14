import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { RATINGS, compare, usd } from '../lib.js';

// Bars: monthly raise at each rating for the household picked above; the picked rating is highlighted.
export default function RaiseChart({ rates, household }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const width = el.clientWidth || 640;
    const height = 220;
    const m = { t: 20, r: 8, b: 28, l: 8 };
    const data = RATINGS.map((r) => ({ r, d: compare(rates, { ...household, rating: r }).monthly }));
    const x = d3.scaleBand().domain(data.map((d) => d.r)).range([m.l, width - m.r]).padding(0.25);
    const y = d3.scaleLinear().domain([0, d3.max(data, (d) => d.d) * 1.15]).range([height - m.b, m.t]);
    const svg = d3.select(el).selectAll('svg').data([null]).join('svg')
      .attr('width', width).attr('height', height).attr('role', 'img')
      .attr('aria-label', 'Monthly raise by disability rating, December 2026 rates versus December 2025 rates');
    svg.selectAll('*').remove();
    const g = svg.selectAll('g.bar').data(data).join('g').attr('class', 'bar');
    g.append('rect').attr('x', (d) => x(d.r)).attr('width', x.bandwidth())
      .attr('y', (d) => y(d.d)).attr('height', (d) => y(0) - y(d.d)).attr('rx', 3)
      .attr('fill', (d) => (d.r === Number(household.rating) ? 'var(--c)' : 'rgba(0,180,255,0.25)'));
    g.append('text').attr('x', (d) => x(d.r) + x.bandwidth() / 2).attr('y', (d) => y(d.d) - 5)
      .attr('text-anchor', 'middle').attr('font-size', 10).attr('font-family', 'var(--f-mono)')
      .attr('fill', 'var(--ink-dim)').text((d) => usd(d.d, false));
    g.append('text').attr('x', (d) => x(d.r) + x.bandwidth() / 2).attr('y', height - 8)
      .attr('text-anchor', 'middle').attr('font-size', 11).attr('font-family', 'var(--f-mono)')
      .attr('fill', 'var(--ink-dim)').text((d) => `${d.r}%`);
  }, [rates, household]);
  return <div ref={ref} className="w-full" />;
}
