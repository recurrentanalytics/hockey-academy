/**
 * Figures of the lessons: rink diagrams drawn from the rink geometry (every dimension from the rule records)
 * and tactical scenarios drawn from the laboratory's library. Compact by design.
 */
import '../render.css';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { FigureSpec, RinkDiagram } from '../../schema.ts';
import { Rink, RinkLabel, viewBounds } from '../../../rink/Rink.tsx';
import { boardsPath, faceoffSpots, getRink, halfWidthAt, type Pt, type RinkGeometry } from '../../../rink/geometry.ts';
import { SPECS, type Sourced, type Standard } from '../../../rink/rulebook.ts';
import { ruleCite, ruleFact } from '../../library.ts';
import { useSettings } from '../../../app/settings.ts';
import { href } from '../../../app/router.ts';
import { frameTimes, sample, type Scenario } from '../../../labs/tactics/engine/model.ts';
import { analyse } from '../../../labs/tactics/engine/analyse.ts';
import { Board } from '../../../labs/tactics/ui/Board.tsx';
import '../../../labs/tactics/ui/board.css';

interface Box { x0: number; x1: number; y0: number; y1: number }
interface Kit { fs: number; v: boolean; S: (p: Pt, dx: number, dy: number) => Pt }
interface Diagram { box?: Box; vertical?: boolean; max?: number; underlay?: ReactNode; body?: (k: Kit) => ReactNode; legend?: ReactNode }

function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(640);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth || 640));
    ro.observe(el); setW(el.clientWidth || 640);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

/** A rink drawn through a window (`box`, in rink metres), optionally with the long axis vertical. */
function Sheet({ std, d, avail, label }: { std: Standard; d: Diagram; avail: number; label: string }) {
  const g = getRink(std);
  const bx = d.box ?? { x0: -g.halfLength - 0.6, x1: g.halfLength + 0.6, y0: -g.halfWidth - 0.6, y1: g.halfWidth + 0.6 };
  const v = !!d.vertical;
  const pad = Math.max(0.6, bx.x1 - g.halfLength, -g.halfLength - bx.x0, bx.y1 - g.halfWidth, -g.halfWidth - bx.y0);
  const b = viewBounds(g, 'full', pad);
  const cw = bx.x1 - bx.x0, ch = bx.y1 - bx.y0;
  const sw = v ? ch : cw, sh = v ? cw : ch;
  const width = Math.min(avail, d.max ?? (v ? 330 : 900));
  const ppm = width / sw;
  const fs = Math.max(11, Math.min(18, width * 0.018)) / ppm;
  const S = (p: Pt, dx: number, dy: number): Pt => (v ? { x: p.x - dy, y: p.y + dx } : { x: p.x + dx, y: p.y + dy });
  return (
    <div className="cr-sheet" style={{ maxWidth: width, aspectRatio: `${sw} / ${sh}` }}>
      <Rink standard={std} view="full" vertical={v} pad={pad} ariaLabel={label} underlay={d.underlay}
        style={{ position: 'absolute', maxWidth: 'none', height: 'auto', width: `${((v ? b.y1 - b.y0 : b.x1 - b.x0) / sw) * 100}%`,
          left: `${(-(v ? bx.y0 - b.y0 : bx.x0 - b.x0) / sw) * 100}%`, top: `${(-(v ? b.x1 - bx.x1 : bx.y0 - b.y0) / sh) * 100}%` }}>
        {d.body?.({ fs, v, S })}
      </Rink>
    </div>
  );
}

/* ---------- drawing helpers (rink metres) ---------- */
const T = RinkLabel;
function Tok({ p, team, label, r }: { p: Pt; team: 'A' | 'B'; label?: string; r: number }) {
  return <g className={`cr-tok cr-${team}`}><circle cx={p.x} cy={p.y} r={r} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />{label ? <T x={p.x} y={p.y} size={r * (label.length > 1 ? 0.92 : 1.15)}>{label}</T> : null}</g>;
}
const Puck = ({ p, r = 0.38 }: { p: Pt; r?: number }) => <circle className="cr-puck" cx={p.x} cy={p.y} r={r} />;
function Arrow({ a, b, cls, head = 0.9, via }: { a: Pt; b: Pt; cls: string; head?: number; via?: Pt }) {
  const f = via ?? a, dx = b.x - f.x, dy = b.y - f.y, n = Math.hypot(dx, dy) || 1, ux = dx / n, uy = dy / n;
  const base = { x: b.x - ux * head, y: b.y - uy * head };
  return (
    <g className={`cr-arrow ${cls}`}>
      <path d={via ? `M${a.x},${a.y} Q${via.x},${via.y} ${base.x},${base.y}` : `M${a.x},${a.y} L${base.x},${base.y}`} strokeWidth={1.8} vectorEffect="non-scaling-stroke" />
      <polygon points={`${b.x},${b.y} ${base.x - uy * head * 0.45},${base.y + ux * head * 0.45} ${base.x + uy * head * 0.45},${base.y - ux * head * 0.45}`} />
    </g>
  );
}
function Key({ p, n, fs }: { p: Pt; n: string; fs: number }) {
  return <g className="cr-key"><circle cx={p.x} cy={p.y} r={fs * 0.8} strokeWidth={1} vectorEffect="non-scaling-stroke" /><T x={p.x} y={p.y} size={fs}>{n}</T></g>;
}
/** A dimension line with end ticks and a key letter beside its middle. */
function Dim({ a, b, n, fs, off = 1 }: { a: Pt; b: Pt; n: string; fs: number; off?: number }) {
  const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, px = -dy / len, py = dx / len, t = fs * 0.45;
  const m = { x: (a.x + b.x) / 2 + px * fs * 1.15 * off, y: (a.y + b.y) / 2 + py * fs * 1.15 * off };
  return (
    <g className="cr-dim">
      <path d={`M${a.x},${a.y} L${b.x},${b.y} M${a.x - px * t},${a.y - py * t} L${a.x + px * t},${a.y + py * t} M${b.x - px * t},${b.y - py * t} L${b.x + px * t},${b.y + py * t}`} strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
      <Key p={m} n={n} fs={fs} />
    </g>
  );
}

/* ---------- values from the rule records ---------- */
const num = (v: number) => String(Number(v.toFixed(2)));
function rulebookValue(std: Standard, s: Sourced): string {
  const f = ruleFact(s.fact);
  if (!s.derived && f && typeof f.value === 'number' && f.unit) return `${num(f.value)} ${f.unit}`;
  return `${num(s.value)} ${SPECS[std].unit}`;
}
function metric(std: Standard, s: Sourced): string {
  const m = s.value * getRink(std).scale;
  return m < 1 ? `${num(m * 100)} cm` : `${m.toFixed(2)} m`;
}
function DimTable({ std, rows }: { std: Standard; rows: [string, string, Sourced][] }) {
  return (
    <div className="tbl-wrap"><table className="tbl cr-dimtbl">
      <thead><tr><th /><th>Dimension</th><th className="n">Rule book</th><th className="n">Metric</th><th>Rule</th></tr></thead>
      <tbody>{rows.map(([k, name, s]) => {
        const f = ruleFact(s.fact);
        return (
          <tr key={name}><td className="mono">{k}</td>
            <td>{name}{s.derived ? <div className="small faint">Derived: {s.derived}.</div> : null}</td>
            <td className="n">{rulebookValue(std, s)}</td><td className="n">{metric(std, s)}</td>
            <td className="mono">{f ? ruleCite(f) : s.fact}</td></tr>
        );
      })}</tbody>
    </table></div>
  );
}
const Statement = ({ id }: { id: string }) => {
  const f = ruleFact(id);
  return f ? <p className="cr-legend">{f.statement} <span className="mono faint">{ruleCite(f)}</span></p> : null;
};

/* ---------- the eleven diagrams ---------- */
function diagram(kind: RinkDiagram, std: Standard, narrow: boolean): Diagram {
  const g: RinkGeometry = getRink(std), spec = SPECS[std];
  const L = g.halfLength, W = g.halfWidth, gl = g.goalLineX, bl = g.blueLineX, es = g.endSpot, cr = g.circleRadius;
  const side = narrow ? 'top' : 'right';
  switch (kind) {
    case 'surface': return {};
    case 'zones': return {
      vertical: narrow,
      underlay: <><rect className="cr-tint-b" x={-L} y={-W} width={L - bl} height={2 * W} /><rect className="cr-tint-a" x={bl} y={-W} width={L - bl} height={2 * W} /></>,
      body: ({ fs, v }) => (<>
        <T x={v ? -15.3 * (bl / 7.77) : -(bl + L) / 2 + 1} y={0} size={fs}>Defending zone</T>
        <T x={v ? 15.3 * (bl / 7.77) : (bl + L) / 2 - 1} y={0} size={fs}>Attacking zone</T>
        {v ? <T x={(cr + bl) / 2} y={0} size={fs}>Neutral zone</T> : <T x={0} y={-(cr + W) / 2} size={fs}>Neutral zone</T>}
        <Arrow a={{ x: -5, y: W - 1.6 }} b={{ x: 5, y: W - 1.6 }} cls="ink" head={1.3} />
      </>),
      legend: <p className="cr-legend">Zones are named from one team’s point of view — here the team attacking the {side} goal (arrow). For its opponent, “defending” and “attacking” swap.</p>,
    };
    case 'lines': return {
      vertical: narrow, box: narrow ? undefined : { x0: -L - 0.6, x1: L + 0.6, y0: -W - 3.6, y1: W + 0.6 },
      body: ({ fs, v }) => [[-gl, 'Goal line'], [-bl, 'Blue line'], [0, 'Centre line'], [bl, 'Blue line'], [gl, 'Goal line']].map(([x, name], i) => {
        const X = x as number;
        if (v) { const lx = X + (X > 0 ? -1 : 1) * fs * 0.95; return <T key={i} x={lx} y={halfWidthAt(g, lx) - 0.9} size={fs} anchor="end">{name}</T>; }
        return <g key={i} className="cr-dim"><path d={`M${X},${-W - 1.2} L${X},${-W - 0.15}`} strokeWidth={1.2} vectorEffect="non-scaling-stroke" /><T x={X} y={-W - 2.1} size={fs}>{name}</T></g>;
      }),
    };
    case 'faceoff': return {
      vertical: narrow,
      body: ({ fs, S }) => (<>
        {faceoffSpots(g).map((s, i) => <circle key={i} className="cr-ring" cx={s.p.x} cy={s.p.y} r={0.95} strokeWidth={2} vectorEffect="non-scaling-stroke" />)}
        {[{ x: 0, y: 0 }, ...[-1, 1].flatMap((sx) => [-1, 1].map((sy) => ({ x: sx * es.x, y: sy * es.y })))].map((c, i) => <circle key={`c${i}`} className="cr-ring" cx={c.x} cy={c.y} r={cr} strokeWidth={2} vectorEffect="non-scaling-stroke" />)}
        <T {...S({ x: 0, y: 0 }, 0, 2.3)} size={fs}>Centre spot</T>
        <T {...S({ x: es.x, y: -es.y }, 0, 2.3)} size={fs}>End-zone spot</T>
        <T {...S({ x: -g.neutralSpot.x, y: -g.neutralSpot.y }, 0, -2)} size={fs}>Neutral spot</T>
      </>),
      legend: <p className="cr-legend">Nine face-off spots are drawn: one at centre ice, four in the neutral zone, four in the end zones. Five of them — centre ice and the four end-zone spots — carry a circle.</p>,
    };
    case 'dimensions': {
      const bf = L - spec.blueLineFarEdgeFromEnd.value * g.scale, cc = { x: L - g.cornerRadius, y: -(W - g.cornerRadius) }, q = Math.SQRT1_2 * g.cornerRadius;
      return {
        vertical: narrow, box: { x0: -L - 3.8, x1: L + 0.8, y0: -W - 3.4, y1: W + 3.6 },
        body: ({ fs }) => (<>
          <Dim a={{ x: -L, y: W + 2 }} b={{ x: L, y: W + 2 }} n="A" fs={fs} />
          <Dim a={{ x: -L - 2, y: -W }} b={{ x: -L - 2, y: W }} n="B" fs={fs} />
          <Dim a={cc} b={{ x: cc.x + q, y: cc.y - q }} n="C" fs={fs} />
          <Dim a={{ x: gl, y: -W - 1.6 }} b={{ x: L, y: -W - 1.6 }} n="D" fs={fs} off={-1} />
          <Dim a={{ x: -L, y: -W - 1.6 }} b={{ x: -bf, y: -W - 1.6 }} n="E" fs={fs} off={-1} />
          <Dim a={{ x: -es.x, y: es.y }} b={{ x: -es.x + cr, y: es.y }} n="F" fs={fs} />
          <Dim a={{ x: -gl + 2.6, y: -g.goalWidth / 2 }} b={{ x: -gl + 2.6, y: g.goalWidth / 2 }} n="G" fs={fs} off={-1} />
          <Dim a={{ x: es.x, y: es.y }} b={{ x: gl, y: es.y }} n="H" fs={fs} />
          <Dim a={{ x: es.x, y: 0 }} b={{ x: es.x, y: -es.y }} n="I" fs={fs} off={-1} />
        </>),
        legend: <DimTable std={std} rows={[
          ['A', 'Length of the rink', spec.length], ['B', 'Width of the rink', spec.width], ['C', 'Corner radius', spec.cornerRadius],
          ['D', 'Goal line from the end boards', spec.goalLineFromEnd], ['E', 'Blue line (neutral-zone edge) from the end boards', spec.blueLineFarEdgeFromEnd],
          ['F', 'Face-off circle radius', spec.faceoffCircleRadius], ['G', 'Goal width', spec.goalWidth],
          ['H', 'End-zone spot from the goal line', spec.endSpotFromGoalLine], ['I', 'End-zone spot from the long axis', spec.endSpotFromAxis],
          ['—', 'Blue line width', spec.blueLineWidth], ['—', 'Centre line width', spec.centreLineWidth], ['—', 'Goal line width', spec.goalLineWidth],
        ]} />,
      };
    }
    case 'crease': {
      const tr = g.trapezoid, hy = Math.max(tr?.halfAtEnd ?? 0, g.creaseHalfWidth) + 1.2, a = Math.PI * 0.8;
      return {
        max: 520, box: { x0: gl - 6, x1: L + 0.5, y0: -hy, y1: hy },
        body: ({ fs }) => (<>
          <T x={gl - g.creaseRadius * 0.48} y={g.creaseHalfWidth * 0.5} size={fs}>Crease</T>
          <T x={gl - 0.25} y={-hy + 1.3 * fs} size={fs} anchor="end">Goal line</T>
          <T x={gl + g.goalDepth / 2} y={0} size={fs * 0.9}>Goal</T>
          {tr ? <><T x={(gl + L) / 2} y={(g.goalWidth / 2 + tr.halfAtGoalLine) / 2 + 0.2} size={fs * 0.9}>Restricted</T><T x={(gl + L) / 2} y={(g.goalWidth / 2 + tr.halfAtGoalLine) / 2 + 0.2 + fs * 1.1} size={fs * 0.9}>area</T></> : null}
          <Dim a={{ x: gl - g.creaseRadius - 0.6, y: -g.creaseHalfWidth }} b={{ x: gl - g.creaseRadius - 0.6, y: g.creaseHalfWidth }} n="A" fs={fs} />
          <Dim a={{ x: gl, y: 0 }} b={{ x: gl + Math.cos(a) * g.creaseRadius, y: -Math.sin(a) * g.creaseRadius * 0.999 }} n="B" fs={fs} off={-1} />
          <Dim a={{ x: gl + g.goalDepth + 0.45, y: -g.goalWidth / 2 }} b={{ x: gl + g.goalDepth + 0.45, y: g.goalWidth / 2 }} n="C" fs={fs} off={-1} />
          {tr ? <Dim a={{ x: gl - 2.9, y: -tr.halfAtGoalLine }} b={{ x: gl - 2.9, y: tr.halfAtGoalLine }} n="D" fs={fs} /> : null}
          <Dim a={{ x: gl, y: hy - 0.6 }} b={{ x: L, y: hy - 0.6 }} n="E" fs={fs} off={-1} />
        </>),
        legend: <DimTable std={std} rows={[
          ['A', 'Crease width', spec.creaseWidth], ['B', 'Crease radius', spec.creaseRadius], ['C', 'Goal width', spec.goalWidth],
          ...(spec.trapezoid ? [['D', 'Restricted area, width on the goal line', spec.trapezoid.atGoalLine], ['—', 'Restricted area, width at the end boards', spec.trapezoid.atEndBoards]] as [string, string, Sourced][] : []),
          ['E', 'Goal line from the end boards', spec.goalLineFromEnd],
        ]} />,
      };
    }
    case 'compare': {
      const n = getRink('NHL'), i = getRink('IIHF'), ns = SPECS.NHL, is = SPECS.IIHF;
      return {
        vertical: narrow, box: { x0: -n.halfLength - 0.8, x1: n.halfLength + 0.8, y0: -i.halfWidth - 0.8, y1: i.halfWidth + 0.8 },
        body: ({ fs, v }) => (<g className="cr-dim">
          <path className="cr-dash" d={boardsPath(n)} strokeWidth={2} vectorEffect="non-scaling-stroke" />
          {[-n.goalLineX, -n.blueLineX, n.blueLineX, n.goalLineX].map((x) => <path key={x} className="cr-dash" d={`M${x},${-halfWidthAt(n, x)} L${x},${halfWidthAt(n, x)}`} strokeWidth={1.2} vectorEffect="non-scaling-stroke" />)}
          {v ? <><T x={11.6} y={0} size={fs}>{is.label} — solid</T><T x={-11.6} y={0} size={fs}>{ns.label} — dashed</T></>
            : <><T x={-13} y={-(i.halfWidth + n.halfWidth) / 2} size={Math.min(fs, 1.5)}>{is.label}</T><T x={-13} y={-n.halfWidth + 1.2} size={fs}>{ns.label}</T></>}
        </g>),
        legend: (<>
          <p className="cr-legend">Solid: the {is.label} sheet, {rulebookValue('IIHF', is.length)} × {rulebookValue('IIHF', is.width)}. Dashed: the {ns.label} boards, goal lines and blue lines, {rulebookValue('NHL', ns.length)} × {rulebookValue('NHL', ns.width)} ({metric('NHL', ns.length)} × {metric('NHL', ns.width)}). Both to the same scale, centred on centre ice.</p>
          {[is.width, is.cornerRadius].map((s) => s.derived ? <p key={s.fact} className="cr-legend faint">{is.label}: {s.derived}. <span className="mono">{ruleFact(s.fact) ? ruleCite(ruleFact(s.fact)!) : ''}</span></p> : null)}
        </>),
      };
    }
    case 'offside': return {
      box: { x0: -3, x1: L + 0.6, y0: -W - 0.6, y1: W + 0.6 },
      underlay: <rect className="cr-tint-a" x={bl} y={-W} width={L - bl} height={2 * W} />,
      body: ({ fs }) => {
        const r = Math.max(0.9, fs * 0.85), c = { x: bl - 4.6, y: 1.2 }, on = { x: bl - 2.2, y: -7.4 }, off = { x: bl + 3.4, y: 7.6 };
        return (<>
          {[c, on, off].map((p, i) => <Arrow key={i} a={{ x: p.x + r, y: p.y }} b={{ x: p.x + r + 2.6, y: p.y }} cls="skate" />)}
          <Tok p={c} team="A" label="C" r={r} /><Tok p={on} team="A" label="LW" r={r} /><Tok p={off} team="A" label="RW" r={r} />
          <Tok p={{ x: bl + 6.5, y: -3.4 }} team="B" label="D" r={r} /><Tok p={{ x: bl + 6.5, y: 3.8 }} team="B" label="D" r={r} /><Tok p={{ x: gl - 1.1, y: 0 }} team="B" label="G" r={r} />
          <Puck p={{ x: c.x + r + 0.5, y: c.y + r * 0.9 }} />
          <T x={c.x} y={c.y + r + fs} size={fs}>Puck</T>
          <T x={on.x - r - 0.4} y={on.y} size={fs} anchor="end" className="cr-good">Onside</T>
          <T x={off.x + 0.4} y={off.y + r + fs} size={fs} className="cr-bad">Offside</T>
          <T x={(bl + L) / 2 + 3} y={-W + 1.4} size={fs}>Attacking zone</T>
        </>);
      },
      legend: <Statement id={`${std.toLowerCase()}.offside.definition`} />,
    };
    case 'icing': {
      const sh = { x: -9.5, y: 3.5 }, end = { x: L - 1.3, y: -8.3 }, t = (gl - sh.x) / (end.x - sh.x), cross = { x: gl, y: sh.y + (end.y - sh.y) * t };
      return {
        vertical: narrow,
        body: ({ fs, S }) => {
          const r = Math.max(0.9, fs * 0.85);
          return (<>
            <path className="cr-dim cr-dash" d={`M${es.x},${-halfWidthAt(g, es.x)} L${es.x},${halfWidthAt(g, es.x)}`} strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
            <Arrow a={{ x: sh.x + 0.9, y: sh.y - 0.3 }} b={end} cls="pass" head={1.2} />
            <Arrow a={{ x: es.x - 3.2, y: -3.6 }} b={{ x: es.x + 1.6, y: -5.2 }} cls="skate" /><Arrow a={{ x: es.x - 4.4, y: -8.6 }} b={{ x: es.x + 1.2, y: -8.4 }} cls="skate" />
            <Tok p={sh} team="A" r={r} /><Tok p={{ x: es.x - 3.2 - r, y: -3.4 }} team="B" label="D" r={r} /><Tok p={{ x: es.x - 4.4 - r, y: -8.6 }} team="A" label="F" r={r} />
            <Puck p={end} />
            <Key p={S(sh, 0, 2.2)} n="1" fs={fs} /><Key p={S(cross, -1.6, 1.5)} n="2" fs={fs} /><Key p={S({ x: es.x, y: -1 }, 0, 1.2)} n="3" fs={fs} />
          </>);
        },
        legend: (<>
          <p className="cr-legend"><b>1</b> the puck is shot from the team’s own half of the ice · <b>2</b> it travels beyond the opposing goal line · <b>3</b> the race for the puck, judged at the end-zone face-off dots (dashed line).</p>
          <Statement id={`${std.toLowerCase()}.icing.definition`} /><Statement id={`${std.toLowerCase()}.icing.hybrid`} />
        </>),
      };
    }
    case 'positions': return {
      vertical: narrow,
      body: ({ fs }) => {
        const r = Math.max(0.95, Math.min(1.4, fs * 0.9)), k = r + 0.15;
        const A: [string, number, number][] = [['C', -k, 0], ['LW', -k, -cr - 1.1], ['RW', -k, cr + 1.1], ['LD', -bl + 1, -3.6], ['RD', -bl + 1, 3.6], ['G', -gl + 1.1, 0]];
        return (<>{A.map(([l, x, y]) => <Tok key={`a${l}`} p={{ x, y }} team="A" label={l} r={r} />)}{A.map(([l, x, y]) => <Tok key={`b${l}`} p={{ x: -x, y: -y }} team="B" label={l} r={r} />)}<Puck p={{ x: 0, y: 0 }} r={0.3} /></>);
      },
      legend: <p className="cr-legend">C centre · LW, RW wingers · LD, RD defencemen · G goaltender. Dark sweaters attack the {side} goal, white the other; left and right are named from each team’s own direction of attack.</p>,
    };
    case 'ice-geography': {
      const cx = L - g.cornerRadius, cy = W - g.cornerRadius, k = 5.2 * Math.SQRT1_2, x0 = es.x - cr, x1 = gl - g.creaseRadius - 2.6;
      return {
        max: 620, box: { x0: bl - 3.2, x1: L + 0.6, y0: -W - 0.6, y1: W + 0.6 },
        underlay: (<g className="cr-region">
          <rect x={x0} y={-(es.y - 1.9)} width={x1 - x0} height={2 * (es.y - 1.9)} />
          <rect x={x1 + 0.3} y={-2.2} width={2.5} height={4.4} />
          {[-1, 1].map((s) => <g key={s}><circle cx={bl + 2.6} cy={s * (W - 4)} r={2.4} /><rect x={es.x - 5} y={s > 0 ? W - 2.5 : -W} width={5.6} height={2.5} /><circle cx={cx + k} cy={s * (cy + k)} r={2.6} /></g>)}
        </g>),
        body: ({ fs }) => (<>
          <T x={(x0 + x1) / 2} y={0} size={fs}>Slot</T>
          <T x={x1 + 1.55} y={-fs * 0.55} size={fs * 0.85}>Net</T><T x={x1 + 1.55} y={fs * 0.55} size={fs * 0.85}>front</T>
          {[-1, 1].map((s) => <g key={s}><T x={bl + 2.6} y={s * (W - 4)} size={fs}>Point</T><T x={es.x - 2.2} y={s * (W - 1.25)} size={fs}>Half-wall</T><T x={cx + k} y={s * (cy + k)} size={fs}>Corner</T></g>)}
        </>),
        legend: <p className="cr-legend">Coaching vocabulary for the attacking end (the team attacks the right goal). No rule defines these regions; their borders are drawn for illustration only.</p>,
      };
    }
  }
}

function RinkFigure({ kind, standard, avail }: { kind: RinkDiagram; standard?: Standard; avail: number }) {
  const preferred = useSettings().standard;
  const std = standard ?? preferred;
  const d = diagram(kind, std, avail < 560);
  return <><Sheet std={std} d={d} avail={avail} label={`${SPECS[std].label} rink: ${kind}`} />{d.legend}</>;
}

/* ---------- scenarios from the tactical library ---------- */
type Lib = Scenario[] | null | undefined; // undefined = loading, null = no library
const loaders = import.meta.glob('../../../labs/tactics/engine/library.ts') as Record<string, () => Promise<{ LIBRARY?: Scenario[] }>>;
let libCache: Lib;
let libPromise: Promise<Lib> | undefined;
function useLibrary(): Lib {
  const [lib, setLib] = useState<Lib>(libCache);
  useEffect(() => {
    if (libCache !== undefined) return;
    const load = Object.values(loaders)[0];
    libPromise ??= load ? load().then((m) => m.LIBRARY ?? null).catch(() => null) : Promise.resolve(null);
    let live = true;
    libPromise.then((l) => { libCache = l; if (live) setLib(l); });
    return () => { live = false; };
  }, []);
  return lib;
}
/**
 * Step-by-step playback of a scenario: the skaters move from one keyframe to the next, and the board stops
 * at each so its note can be read. `t` is null while standing at a keyframe.
 */
function usePlayback(s: Scenario | undefined, start: number) {
  const [frame, setFrame] = useState(start);
  const [t, setT] = useState<number | null>(null);
  const [target, setTarget] = useState<number | null>(null); // keyframe the motion runs to; null = still
  const tRef = useRef<number | null>(null); tRef.current = t;
  useEffect(() => { setFrame(start); setT(null); setTarget(null); }, [s, start]);
  useEffect(() => {
    if (!s || target === null) return;
    const ts = frameTimes(s), goal = ts[target];
    if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) { setFrame(target); setT(null); setTarget(null); return; }
    let raf = 0, last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      const cur = tRef.current ?? ts[frame];
      const next = cur + dt;
      if (next >= goal) { setFrame(target); setT(null); setTarget(null); return; }
      tRef.current = next; setT(next);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [s, target]); // eslint-disable-line react-hooks/exhaustive-deps
  const n = s?.frames.length ?? 0;
  return {
    frame, moving: target !== null, sample: s && t !== null ? sample(s, t) : null,
    step: () => { if (frame < n - 1) setTarget(frame + 1); },
    playAll: () => { if (frame >= n - 1) { setFrame(0); setT(null); } setTarget(n - 1); },
    back: () => { setTarget(null); setT(null); setFrame((f) => Math.max(0, f - 1)); },
    stop: () => { setTarget(null); setT(null); },
    reset: () => { setTarget(null); setT(null); setFrame(0); },
  };
}

function ScenarioFigure({ spec, avail }: { spec: Extract<FigureSpec, { kind: 'scenario' }>; avail: number }) {
  const lib = useLibrary();
  const s = lib?.find((x) => x.id === spec.scenarioId);
  const start = s ? Math.max(0, Math.min(s.frames.length - 1, spec.frame ?? 0)) : 0;
  const pb = usePlayback(s, start);
  const fi = pb.frame;
  const overlay = spec.overlay ?? 'none';
  // the same board and the same model reading as the Tactical Rink Laboratory, so a figure and the lab never disagree
  const model = useMemo(() => (s && overlay !== 'none' ? analyse(s, fi) : null), [s, fi, overlay]);
  if (lib === undefined) return <div className="cr-pending">Loading the figure…</div>;
  if (!s) return <div className="cr-pending">Figure in preparation.</div>;
  const f = s.frames[fi], v = s.view !== 'full' && avail < 560, many = s.frames.length > 1;
  return (<>
    <div className="cr-sheet" style={{ maxWidth: v ? 360 : s.view === 'full' ? 900 : 640 }}>
      <Board scenario={s} frame={fi} sample={pb.sample} vertical={v} analysis={pb.moving ? null : model} show={{ control: overlay === 'control', lanes: overlay === 'lanes', marks: !pb.moving, labels: true }} />
    </div>
    {many ? (
      <div className="cr-play" role="group" aria-label="Play the scenario">
        <button type="button" onClick={pb.back} disabled={pb.moving || fi === 0} aria-label="Previous step">‹</button>
        {pb.moving
          ? <button type="button" onClick={pb.stop} aria-label="Stop">⏸</button>
          : fi < s.frames.length - 1
            ? <button type="button" className="cr-play-main" onClick={pb.step}>Next step ›</button>
            : <button type="button" className="cr-play-main" onClick={pb.reset}>From the start</button>}
        <button type="button" onClick={pb.playAll} disabled={pb.moving} aria-label="Play to the end">▶ Play all</button>
        <span className="cr-play-dots" aria-hidden="true">{s.frames.map((_, k) => <i key={k} data-on={k === fi || undefined} />)}</span>
      </div>
    ) : null}
    {many && f.note && !pb.moving ? <p className="cr-play-note"><b>{f.title || `Step ${fi + 1}`}.</b> {f.note}</p> : null}
    <p className="cr-legend">{s.title} — {f.title || `frame ${fi + 1}`} ({fi + 1} of {s.frames.length}). Solid line: skating; wavy: with the puck; dashed: pass; double red: shot.{' '}
      {overlay === 'lanes' ? 'Lanes from the puck carrier: green open, amber tight, red dotted closed, with the margin in seconds. ' : ''}
      {overlay === 'control' ? 'Shading: the team that could get a skater to that ice first (dark team in its own colour, white team in red). ' : ''}
      <a href={href('lab-tactics', { scenario: s.id, overlay: overlay === 'none' ? undefined : overlay })}>Open in the Tactical Lab</a></p>
    {overlay !== 'none' ? <p className="cr-legend faint"><span className="mono">M · Model</span> The {overlay === 'control' ? 'space-control shading' : 'passing-lane verdicts'} come from the Academy’s geometric time-to-intercept model with its default skater and pass assumptions; they are not measurements.</p> : null}
  </>);
}

/** Any figure of a lesson or task, without its caption. */
export function FigureView({ figure }: { figure: FigureSpec }) {
  const [ref, w] = useWidth();
  return <div ref={ref} className="cr-fig">{figure.kind === 'rink' ? <RinkFigure kind={figure.diagram} standard={figure.standard} avail={w} /> : <ScenarioFigure spec={figure} avail={w} />}</div>;
}
