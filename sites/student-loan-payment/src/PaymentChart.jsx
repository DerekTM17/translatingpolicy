import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { comparePlans } from './lib.js';

export default function PaymentChart({ rules, input, colors }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const W = el.clientWidth || 700, H = 300, m = { t: 16, r: 16, b: 40, l: 56 };
    const xs = d3.range(0, 150001, 1000);
    const series = {};
    for (const x of xs) {
      for (const p of comparePlans(rules, { ...input, agi: x }).plans) (series[p.id] ||= { name: p.name, pts: [] }).pts.push([x, p.monthly]);
    }
    const maxY = d3.max(Object.values(series).flatMap((s) => s.pts.map((d) => d[1]))) || 1;
    const x = d3.scaleLinear().domain([0, 150000]).range([m.l, W - m.r]);
    const y = d3.scaleLinear().domain([0, maxY * 1.08]).nice().range([H - m.b, m.t]);
    const svg = d3.select(el).selectAll('svg').data([0]).join('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('role', 'img')
      .attr('aria-label', 'Monthly payment by income for each plan');
    svg.selectAll('*').remove();
    svg.append('g').attr('transform', `translate(0,${H - m.b})`).call(d3.axisBottom(x).ticks(6).tickFormat((d) => `$${d / 1000}k`))
      .call((g) => g.selectAll('text,line,path').attr('stroke-opacity', 0.4).attr('fill', 'var(--ink-dim)'));
    svg.append('g').attr('transform', `translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5).tickFormat((d) => `$${d}`))
      .call((g) => g.selectAll('text,line,path').attr('stroke-opacity', 0.4).attr('fill', 'var(--ink-dim)'));
    const line = d3.line().x((d) => x(d[0])).y((d) => y(d[1])).curve(d3.curveStepAfter);
    for (const [id, s] of Object.entries(series)) {
      svg.append('path').attr('d', line(s.pts)).attr('fill', 'none').attr('stroke', colors[id]).attr('stroke-width', id === 'rap' ? 2.5 : 1.5)
        .attr('stroke-dasharray', id === 'standard' || id === 'tiered' ? '4 4' : null);
      const last = s.pts[s.pts.length - 1];
      svg.append('text').attr('x', x(last[0]) - 4).attr('y', y(last[1]) - 6).attr('text-anchor', 'end').attr('font-size', 11)
        .attr('fill', colors[id]).text(s.name.replace(/ \(.*\)/, ''));
    }
    const ax = Math.min(input.agi, 150000);
    svg.append('line').attr('x1', x(ax)).attr('x2', x(ax)).attr('y1', m.t).attr('y2', H - m.b).attr('stroke', 'var(--ink)').attr('stroke-opacity', 0.5).attr('stroke-dasharray', '2 3');
    svg.append('text').attr('x', x(ax) + 4).attr('y', m.t + 10).attr('font-size', 11).attr('fill', 'var(--ink)').text('you');
  }, [rules, input, colors]);
  return <div ref={ref} className="mt-4 w-full" />;
}
