import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { usdShort, annualize } from '../lib.js';

// Horizontal bars: approximate yearly formula highway money for the 15 largest states, plus the selected one.
export default function StateChart({ ranked, selected, days }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const top = ranked.slice(0, 15);
    const mine = ranked.find((s) => s.name === selected);
    const rows = mine && !top.includes(mine) ? [...top, mine] : top;
    const yearly = (s) => annualize(s.extension, days);
    const width = Math.max(300, el.clientWidth);
    const rowH = 24;
    const m = { top: 6, right: 110, bottom: 26, left: 160 };
    const height = m.top + m.bottom + rows.length * rowH;
    const x = d3.scaleLinear().domain([0, d3.max(rows, yearly) || 1]).nice().range([m.left, width - m.right]);
    const y = d3.scaleBand().domain(rows.map((r) => r.name)).range([m.top, height - m.bottom]).padding(0.2);
    const svg = d3.select(el).selectAll('svg').data([null]).join('svg').attr('width', width).attr('height', height)
      .attr('role', 'img').attr('aria-label', rows.map((r) => `${r.name}: about ${usdShort(yearly(r))} a year`).join('. '));
    svg.selectAll('*').remove();
    const g = svg.append('g');
    rows.forEach((r) => {
      const cls = r.name === selected ? 'mine' : 'other';
      const cy = y(r.name) + y.bandwidth() / 2;
      g.append('text').attr('class', `lab ${cls}`).attr('x', m.left - 10).attr('y', cy).attr('dy', '0.35em').attr('text-anchor', 'end').text(`${r.rank}. ${r.name}`);
      g.append('rect').attr('class', `bar ${cls}`).attr('x', x(0)).attr('y', y(r.name)).attr('height', y.bandwidth()).attr('width', 0)
        .transition().duration(500).attr('width', Math.max(0, x(yearly(r)) - x(0)));
      g.append('text').attr('class', 'val').attr('x', x(yearly(r)) + 6).attr('y', cy).attr('dy', '0.35em').text(usdShort(yearly(r)));
    });
    svg.append('g').attr('class', 'axis').attr('transform', `translate(0,${height - m.bottom})`)
      .call(d3.axisBottom(x).ticks(Math.min(4, Math.floor(width / 140))).tickFormat((v) => `$${(v / 1e9).toFixed(1)}B`));
  }, [ranked, selected, days]);
  return <div className="chart" ref={ref} />;
}
