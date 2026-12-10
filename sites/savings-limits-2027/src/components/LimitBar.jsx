import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { usd } from '../lib.js';

// Horizontal bar: your planned 2027 contributions against your 2027 limit, with the 2026 limit marked.
export default function LimitBar({ planned, limit, limit2026 }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const width = el.clientWidth || 600;
    const height = 70;
    const max = Math.max(limit, planned) * 1.05;
    const x = d3.scaleLinear().domain([0, max]).range([0, width]);
    const svg = d3.select(el).selectAll('svg').data([null]).join('svg')
      .attr('width', width).attr('height', height).attr('role', 'img')
      .attr('aria-label', `You plan ${usd(planned)} of a ${usd(limit)} limit`);
    svg.selectAll('*').remove();
    svg.append('rect').attr('x', 0).attr('y', 18).attr('height', 22).attr('width', x(limit))
      .attr('rx', 4).attr('fill', 'rgba(0,180,255,0.12)').attr('stroke', 'rgba(0,180,255,0.4)');
    svg.append('rect').attr('x', 0).attr('y', 18).attr('height', 22).attr('width', x(Math.min(planned, max)))
      .attr('rx', 4).attr('fill', 'var(--c)');
    if (limit2026 != null) {
      svg.append('line').attr('x1', x(limit2026)).attr('x2', x(limit2026)).attr('y1', 12).attr('y2', 46)
        .attr('stroke', 'var(--accent)').attr('stroke-dasharray', '3 3');
      svg.append('text').attr('x', x(limit2026)).attr('y', 60).attr('text-anchor', 'middle')
        .attr('fill', 'var(--ink-dim)').attr('font-size', 11).attr('font-family', 'var(--f-mono)')
        .text(`2026 limit ${usd(limit2026)}`);
    }
    svg.append('text').attr('x', Math.min(x(limit), width - 4)).attr('y', 12).attr('text-anchor', 'end')
      .attr('fill', 'var(--ink-dim)').attr('font-size', 11).attr('font-family', 'var(--f-mono)')
      .text(`2027 limit ${usd(limit)}`);
  }, [planned, limit, limit2026]);
  return <div ref={ref} className="w-full" />;
}
