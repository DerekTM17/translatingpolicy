import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { usd } from '../lib.js';

// Horizontal bars: extra yearly cost (debt) and extra yearly earnings (savings) for each scenario.
export default function ScenarioChart({ rows }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const width = Math.max(300, el.clientWidth);
    const rowH = 54;
    const m = { top: 8, right: 90, bottom: 26, left: 92 };
    const height = m.top + m.bottom + rows.length * rowH;
    const max = d3.max(rows, (r) => Math.max(r.debt, r.save)) || 1;
    const x = d3.scaleLinear().domain([0, max]).nice().range([m.left, width - m.right]);
    const y = d3.scaleBand().domain(rows.map((r) => r.label)).range([m.top, height - m.bottom]).padding(0.25);
    const svg = d3.select(el).selectAll('svg').data([null]).join('svg').attr('width', width).attr('height', height)
      .attr('role', 'img').attr('aria-label', rows.map((r) => `${r.label}: you pay ${usd(r.debt)} more a year, savings earn ${usd(r.save)} more`).join('. '));
    svg.selectAll('*').remove();
    const half = y.bandwidth() / 2;
    const g = svg.append('g');
    rows.forEach((r) => {
      const y0 = y(r.label);
      g.append('text').attr('class', 'lab').attr('x', m.left - 10).attr('y', y0 + half).attr('dy', '0.35em').attr('text-anchor', 'end').text(r.label);
      g.append('rect').attr('class', 'bar debt').attr('x', x(0)).attr('y', y0).attr('height', half - 2).attr('width', 0)
        .transition().duration(500).attr('width', Math.max(0, x(r.debt) - x(0)));
      g.append('text').attr('class', 'val debt').attr('x', x(r.debt) + 6).attr('y', y0 + half / 2).attr('dy', '0.35em').text(`${usd(r.debt)} paid`);
      g.append('rect').attr('class', 'bar save').attr('x', x(0)).attr('y', y0 + half).attr('height', half - 2).attr('width', 0)
        .transition().duration(500).attr('width', Math.max(0, x(r.save) - x(0)));
      g.append('text').attr('class', 'val save').attr('x', x(r.save) + 6).attr('y', y0 + half * 1.5).attr('dy', '0.35em').text(`${usd(r.save)} earned`);
    });
    svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${height - m.bottom})`)
      .call(d3.axisBottom(x).ticks(Math.min(5, Math.floor(width / 110))).tickFormat((v) => usd(v)));
  }, [rows]);
  return <div className="chart" ref={ref} />;
}
