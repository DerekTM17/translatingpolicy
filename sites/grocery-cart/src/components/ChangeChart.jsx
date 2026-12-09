import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { usd } from '../lib.js';

// Diverging bars: how much more (red, right) or less (green, left) each cart line costs than about a year ago.
export default function ChangeChart({ lines }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const rows = lines.filter((l) => l.yearAgo !== null).map((l) => ({ name: l.name, diff: l.now - l.yearAgo }))
      .sort((a, b) => b.diff - a.diff);
    d3.select(el).selectAll('*').remove();
    if (!rows.length) return;
    const width = Math.max(300, el.clientWidth);
    const rowH = 30;
    const m = { top: 6, right: 70, bottom: 26, left: Math.min(190, width * 0.42) };
    const height = m.top + m.bottom + rows.length * rowH;
    const ext = d3.max(rows, (r) => Math.abs(r.diff)) || 1;
    const x = d3.scaleLinear().domain([-ext, ext]).nice().range([m.left, width - m.right]);
    const y = d3.scaleBand().domain(rows.map((r) => r.name)).range([m.top, height - m.bottom]).padding(0.28);
    const svg = d3.select(el).append('svg').attr('width', width).attr('height', height).attr('role', 'img')
      .attr('aria-label', rows.map((r) => `${r.name}: ${r.diff >= 0 ? usd(r.diff) + ' more' : usd(-r.diff) + ' less'} than a year ago`).join('. '));
    svg.append('line').attr('x1', x(0)).attr('x2', x(0)).attr('y1', m.top).attr('y2', height - m.bottom).attr('stroke', 'var(--line)');
    const g = svg.append('g');
    rows.forEach((r) => {
      const y0 = y(r.name);
      const up = r.diff >= 0;
      g.append('text').attr('class', 'lab').attr('x', m.left - 10).attr('y', y0 + y.bandwidth() / 2).attr('dy', '0.35em').attr('text-anchor', 'end').text(r.name);
      g.append('rect').attr('class', `bar ${up ? 'debt' : 'save'}`).attr('y', y0).attr('height', y.bandwidth())
        .attr('x', up ? x(0) : x(r.diff)).attr('width', Math.abs(x(r.diff) - x(0)));
      g.append('text').attr('class', `val ${up ? 'debt' : 'save'}`).attr('x', x(Math.max(r.diff, 0)) + 6).attr('y', y0 + y.bandwidth() / 2).attr('dy', '0.35em')
        .text(`${up ? '+' : '-'}${usd(Math.abs(r.diff))}`);
    });
    svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${height - m.bottom})`)
      .call(d3.axisBottom(x).ticks(Math.min(5, Math.floor(width / 120))).tickFormat((v) => (v < 0 ? '-' : v > 0 ? '+' : '') + usd(Math.abs(v))));
  }, [lines]);
  return <div className="chart" ref={ref} />;
}
