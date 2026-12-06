/** Line charts for the sweeps, on the shared ChartFrame: fixed series order, direct labels, legend, hover read-out, table. */
import { useState, type ReactNode } from 'react';
import { ChartFrame, linePath, type Scale } from '../../../ui/chart.tsx';

export interface Series {
  name: string;
  /** fixed slot: 0 = blue, 1 = red, 2 = ink. Colour follows the series, never its position in a filtered list. */
  slot: 0 | 1 | 2;
  dash?: boolean;
  points: { x: number; y: number }[];
  /** short label written at the end of the line */
  short?: string;
}
const SERIES_CLASS = ['series', 'series alt', 'series ink'];

function valueAt(points: { x: number; y: number }[], x: number): number | null {
  if (!points.length || x < points[0].x || x > points[points.length - 1].x) return null;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i];
    if (x <= b.x) return b.x === a.x ? b.y : a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x);
  }
  return points[points.length - 1].y;
}

function Plot({ sx, sy, w, h, series, markX, markLabel, dots, xFormat, yFormat }: {
  sx: Scale; sy: Scale; w: number; h: number; series: Series[]; markX?: number; markLabel?: string;
  dots?: { x: number; y: number; label: string; slot: 0 | 1 | 2 }[]; xFormat: (v: number) => string; yFormat: (v: number) => string;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const inX = (v: number) => v >= sx.domain[0] && v <= sx.domain[1];
  const rows = hover === null ? [] : series.map((s) => ({ s, v: valueAt(s.points, hover) })).filter((r): r is { s: Series; v: number } => r.v !== null);
  const tipW = 148, tipH = 18 + rows.length * 14;
  const hx = hover === null ? 0 : sx(hover);
  const tipX = hx + 10 + tipW > w ? hx - 10 - tipW : hx + 10;
  // direct labels at the right-hand end; nudged apart if two lines end together
  const ends = series.filter((s) => s.short && s.points.length).map((s) => ({ s, y: sy(s.points[s.points.length - 1].y) })).sort((a, b) => a.y - b.y);
  for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 12) ends[i].y = ends[i - 1].y + 12;
  return (
    <g>
      {markX !== undefined && inX(markX) ? (
        <g>
          <line className="gk-mark" x1={sx(markX)} x2={sx(markX)} y1={0} y2={h} />
          {markLabel ? <text className="gk-direct" x={sx(markX) + (sx(markX) > w - 70 ? -5 : 5)} y={10} textAnchor={sx(markX) > w - 70 ? 'end' : 'start'}>{markLabel}</text> : null}
        </g>
      ) : null}
      {series.map((s) => <path key={s.name} className={`${SERIES_CLASS[s.slot]}${s.dash ? ' dash' : ''}`} d={linePath(s.points.map((p) => ({ x: sx(p.x), y: sy(p.y) })))} />)}
      {ends.map(({ s, y }) => <text key={s.name} className="gk-direct" x={w - 4} y={Math.max(10, Math.min(h - 4, y - 6))} textAnchor="end">{s.short}</text>)}
      {(dots ?? []).filter((d) => inX(d.x)).map((d) => (
        <g key={d.label}>
          <circle className={`gk-dot s${d.slot}`} cx={sx(d.x)} cy={sy(d.y)} r={5} />
          <text className="gk-direct" x={sx(d.x) + (sx(d.x) > w - 110 ? -8 : 8)} y={sy(d.y) - 8} textAnchor={sx(d.x) > w - 110 ? 'end' : 'start'}>{d.label}</text>
        </g>
      ))}
      {hover !== null && rows.length ? (
        <g pointerEvents="none">
          <line className="gk-cross" x1={hx} x2={hx} y1={0} y2={h} />
          {rows.map(({ s, v }) => <circle key={s.name} className={`gk-dot s${s.slot}`} cx={hx} cy={sy(v)} r={4} />)}
          <g className="gk-tip" transform={`translate(${tipX},${Math.max(0, Math.min(h - tipH, 8))})`}>
            <rect width={tipW} height={tipH} rx={2} />
            <text x={8} y={13}>{xFormat(hover)}</text>
            {rows.map(({ s, v }, i) => (
              <g key={s.name} transform={`translate(8,${26 + i * 14})`}>
                <circle className={`gk-dot s${s.slot}`} cx={3} cy={-3.5} r={3} strokeWidth={0} />
                <text x={11}>{`${s.short ?? s.name}  ${yFormat(v)}`}</text>
              </g>
            ))}
          </g>
        </g>
      ) : null}
      <rect x={0} y={0} width={w} height={h} fill="transparent"
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          if (r.width > 0) setHover(sx.invert(((e.clientX - r.left) / r.width) * w));
        }}
        onPointerLeave={() => setHover(null)} />
    </g>
  );
}

export function LineChart({ title, ariaLabel, x, y, xLabel, yLabel, series, markX, markLabel, dots, xFormat = (v) => v.toFixed(2), yFormat = (v) => v.toFixed(2), xTickFormat, yTickFormat, tableX, note }: {
  title: string; ariaLabel: string; x: [number, number]; y: [number, number]; xLabel: string; yLabel: string; series: Series[];
  markX?: number; markLabel?: string; dots?: { x: number; y: number; label: string; slot: 0 | 1 | 2 }[];
  xFormat?: (v: number) => string; yFormat?: (v: number) => string; xTickFormat?: (v: number) => string; yTickFormat?: (v: number) => string;
  /** column heading for x in the table of values */
  tableX: string; note?: ReactNode;
}) {
  // a short table of values: about eight rows across the x-range
  const base = series[0]?.points ?? [];
  const stepN = Math.max(1, Math.floor(base.length / 8));
  const rows = base.filter((_, i) => i % stepN === 0 || i === base.length - 1);
  return (
    <div className="gk-chart">
      <ChartFrame x={x} y={y} xLabel={xLabel} yLabel={yLabel} title={title} ariaLabel={ariaLabel} xFormat={xTickFormat ?? String} yFormat={yTickFormat ?? String}>
        {({ x: sx, y: sy, w, h }) => <Plot sx={sx} sy={sy} w={w} h={h} series={series} markX={markX} markLabel={markLabel} dots={dots} xFormat={xFormat} yFormat={yFormat} />}
      </ChartFrame>
      {series.length > 1 ? (
        <div className="gk-legend">
          {series.map((s) => <span key={s.name}><i className={`s${s.slot}${s.dash ? ' dash' : ''}`} />{s.name}</span>)}
        </div>
      ) : null}
      {note ? <div className="small muted" style={{ padding: '4px 2px 0' }}>{note}</div> : null}
      <details className="gk-values">
        <summary>Table of values</summary>
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th className="n">{tableX}</th>{series.map((s) => <th key={s.name} className="n">{s.short ?? s.name}</th>)}</tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.x}>
                  <td className="n">{xFormat(r.x)}</td>
                  {series.map((s) => { const v = valueAt(s.points, r.x); return <td key={s.name} className="n">{v === null ? '–' : yFormat(v)}</td>; })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
