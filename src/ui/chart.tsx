/** Hand-built SVG chart primitives. Every chart in the Academy is drawn from these. */
import type { ReactNode } from 'react';

export type Scale = ((v: number) => number) & { domain: [number, number]; range: [number, number]; invert: (p: number) => number };

export function linear(domain: [number, number], range: [number, number]): Scale {
  const [d0, d1] = domain, [r0, r1] = range;
  const k = d1 === d0 ? 0 : (r1 - r0) / (d1 - d0);
  const f = ((v: number) => r0 + (v - d0) * k) as Scale;
  f.domain = domain; f.range = range;
  f.invert = (p: number) => (k === 0 ? d0 : d0 + (p - r0) / k);
  return f;
}

/** Round tick values covering [min, max]. */
export function ticks(min: number, max: number, count = 5): number[] {
  if (!(max > min)) return [min];
  const raw = (max - min) / Math.max(1, count);
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? 10 * mag;
  const out: number[] = [];
  for (let v = Math.ceil(min / step - 1e-9) * step; v <= max + step * 1e-9; v += step) out.push(Number(v.toFixed(10)));
  return out;
}

export function extent(values: readonly number[], pad = 0): [number, number] {
  let lo = Infinity, hi = -Infinity;
  for (const v of values) { if (v < lo) lo = v; if (v > hi) hi = v; }
  if (!isFinite(lo)) return [0, 1];
  const p = (hi - lo) * pad;
  return [lo - p, hi + p];
}

export function linePath(points: readonly { x: number; y: number }[]): string {
  return points.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ');
}

export interface FrameProps {
  width?: number; height?: number;
  margin?: { top: number; right: number; bottom: number; left: number };
  x: [number, number]; y: [number, number];
  xLabel?: string; yLabel?: string; title?: string;
  xTicks?: number[]; yTicks?: number[];
  xFormat?: (v: number) => string; yFormat?: (v: number) => string;
  children: (s: { x: Scale; y: Scale; w: number; h: number }) => ReactNode;
  ariaLabel: string;
}

/** Axes, gridlines and labels; children draw the data with the supplied scales. */
export function ChartFrame({
  width = 560, height = 320, margin = { top: 22, right: 16, bottom: 40, left: 48 },
  x, y, xLabel, yLabel, title, xTicks, yTicks, xFormat = String, yFormat = String, children, ariaLabel,
}: FrameProps) {
  const w = width - margin.left - margin.right, h = height - margin.top - margin.bottom;
  const sx = linear(x, [0, w]), sy = linear(y, [h, 0]);
  const xt = xTicks ?? ticks(x[0], x[1], 6), yt = yTicks ?? ticks(y[0], y[1], 5);
  return (
    <svg className="chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={ariaLabel} style={{ width: '100%', height: 'auto', display: 'block' }}>
      <g transform={`translate(${margin.left},${margin.top})`}>
        {yt.map((t) => <line key={`gy${t}`} className="gridline" x1={0} x2={w} y1={sy(t)} y2={sy(t)} />)}
        <g className="axis">
          <line x1={0} x2={w} y1={h} y2={h} />
          <line x1={0} x2={0} y1={0} y2={h} />
          {xt.map((t) => <g key={`x${t}`} transform={`translate(${sx(t)},${h})`}><line y2={4} /><text y={16} textAnchor="middle">{xFormat(t)}</text></g>)}
          {yt.map((t) => <g key={`y${t}`} transform={`translate(0,${sy(t)})`}><line x2={-4} /><text x={-8} dy="0.32em" textAnchor="end">{yFormat(t)}</text></g>)}
        </g>
        {xLabel ? <text x={w} y={h + 33} textAnchor="end">{xLabel}</text> : null}
        {yLabel ? <text x={-margin.left + 4} y={-9} textAnchor="start">{yLabel}</text> : null}
        {title ? <text className="title" x={w} y={-9} textAnchor="end">{title}</text> : null}
        {children({ x: sx, y: sy, w, h })}
      </g>
    </svg>
  );
}
