/** The top view: puck, posts, wedge, block and shadow on the ice, drawn in rink metres on the shared <Rink>. */
import { useRef, useState, type ReactNode } from 'react';
import { Rink, RinkLabel } from '../../../rink/Rink.tsx';
import type { Pt } from '../../../rink/geometry.ts';
import { bearing, blockEnds, DEG } from '../engine/angles.ts';
import { toGoalFrame, toRink } from '../engine/frame.ts';
import { pointOnPath } from '../engine/recovery.ts';
import type { CoverageMap } from '../engine/sweeps.ts';
import type { Ice } from '../engine/types.ts';
import { CLEARANCE, MAX_DEPTH, type LabState, type Scene, type ViewId } from '../state.ts';

type Handle = 'puck' | 'puck2' | 'keeper';
const THIN = { strokeWidth: 1.5, vectorEffect: 'non-scaling-stroke' as const };

export interface TopViewProps {
  view: ViewId;
  state: LabState;
  scene: Scene;
  map?: CoverageMap | null;
  onPuck: (q: Ice) => void;
  onPuck2: (q: Ice) => void;
  /** dragging the goalkeeper: a depth and a displacement along the goal line */
  onKeeper: (depth: number, offset: number) => void;
  onHover?: (q: Ice | null) => void;
}

export function TopView({ view, state, scene, map, onPuck, onPuck2, onKeeper, onHover }: TopViewProps) {
  const { g, puck, puck2, mouth } = scene;
  const drag = useRef<Handle | null>(null);
  const [dragging, setDragging] = useState(false);
  const R = (q: Ice): Pt => toRink(g, q);
  const pts = (list: Ice[]) => list.map((q) => { const p = R(q); return `${p.x},${p.y}`; }).join(' ');
  const hw = mouth.width / 2;
  const postL: Ice = { u: -hw, d: 0 }, postR: Ice = { u: hw, d: 0 };
  const rec = scene.recovery;
  const isRecovery = view === 'recovery';

  /* ---- pointer work ---- */
  const handles = (): { id: Handle; at: Ice }[] => {
    const h: { id: Handle; at: Ice }[] = [{ id: 'puck', at: puck }];
    if (isRecovery) h.push({ id: 'puck2', at: puck2 }, { id: 'keeper', at: rec.start });
    else h.push({ id: 'keeper', at: scene.keeper });
    return h;
  };
  const pick = (p: Pt, touch: boolean): Handle | null => {
    const q = toGoalFrame(g, p);
    let best: Handle | null = null, bd = touch ? 2.4 : 1.5;
    for (const h of handles()) { const d = Math.hypot(h.at.u - q.u, h.at.d - q.d); if (d < bd) { bd = d; best = h.id; } }
    return best;
  };
  const apply = (h: Handle, p: Pt) => {
    const q = toGoalFrame(g, p);
    if (h === 'puck') onPuck(q);
    else if (h === 'puck2') onPuck2(q);
    else {
      const depth = Math.min(MAX_DEPTH, Math.max(0, Math.min(q.d, puck.d - CLEARANCE)));
      const offset = q.u - (puck.u * depth) / puck.d;
      onKeeper(depth, Math.max(-1.5, Math.min(1.5, offset)));
    }
  };

  /* ---- drawing pieces ---- */
  const wedge = (from: Ice, cls = '') => <polygon className={`gk-wedge ${cls}`} points={pts([from, postL, postR])} {...THIN} />;
  /** the strip of ice hidden behind a block, from the block to the goal line */
  const shade = (from: Ice, ends: readonly [Ice, Ice]) => {
    if (!ends.every((e) => from.d - e.d > 1e-6)) return null;
    const img = (e: Ice): Ice => ({ u: from.u + ((e.u - from.u) * from.d) / (from.d - e.d), d: 0 });
    const a = img(ends[0]), b = img(ends[1]);
    const ca = { u: Math.max(-hw, Math.min(hw, a.u)), d: 0 }, cb = { u: Math.max(-hw, Math.min(hw, b.u)), d: 0 };
    return (
      <>
        <polygon className="gk-shade" points={pts([ends[0], ends[1], b, a])} />
        {Math.abs(cb.u - ca.u) > 1e-6 ? <line className="gk-covered" x1={R(ca).x} y1={R(ca).y} x2={R(cb).x} y2={R(cb).y} strokeWidth={5} vectorEffect="non-scaling-stroke" /> : null}
      </>
    );
  };
  const block = (centre: Ice, facing: Ice, cls = '', yaw = 0) => {
    const [a, b] = blockEnds(centre, facing, state.width, yaw);
    const out: ReactNode[] = [<line key="b" className={`gk-block ${cls}`} x1={R(a).x} y1={R(a).y} x2={R(b).x} y2={R(b).y} strokeWidth={5} vectorEffect="non-scaling-stroke" />];
    if (state.hands && state.reach > 0) {
      const [ha, hb] = blockEnds(centre, facing, state.width + 2 * state.reach, yaw);
      out.push(<line key="h1" className={`gk-block hand ${cls}`} x1={R(ha).x} y1={R(ha).y} x2={R(a).x} y2={R(a).y} strokeWidth={2.5} vectorEffect="non-scaling-stroke" />);
      out.push(<line key="h2" className={`gk-block hand ${cls}`} x1={R(b).x} y1={R(b).y} x2={R(hb).x} y2={R(hb).y} strokeWidth={2.5} vectorEffect="non-scaling-stroke" />);
    }
    return <g>{out}</g>;
  };
  const puckMark = (q: Ice, label: string) => {
    const p = R(q);
    return (
      <g>
        <circle className="gk-handle" cx={p.x} cy={p.y} r={0.95} {...THIN} />
        <circle className="gk-puck" cx={p.x} cy={p.y} r={0.3} strokeWidth={1} vectorEffect="non-scaling-stroke" />
        <RinkLabel x={p.x - 1.25} y={p.y + (q.u >= 0 ? 1.1 : -1.1)} size={0.9}>{label}</RinkLabel>
      </g>
    );
  };
  const centreLine = (from: Ice) => <line className="gk-centre" x1={R(from).x} y1={R(from).y} x2={g.goalLineX} y2={0} {...THIN} />;
  const keeperHandle = (at: Ice) => <circle className="gk-keeper" cx={R(at).x} cy={R(at).y} r={0.24} {...THIN} />;

  /** an arc at the puck between two bearings, with its size in degrees written beside it */
  const angleArc = (from: Ice, b0: number, b1: number, cls: string, side: -1 | 1) => {
    if (!(b1 - b0 > 1e-4)) return null;
    const r = Math.min(3.2, Math.max(1.6, Math.hypot(from.u, from.d) * 0.36));
    const at = (phi: number, rad: number): Ice => ({ u: from.u + rad * Math.sin(phi), d: from.d - rad * Math.cos(phi) });
    const n = 12, arc: Ice[] = [];
    for (let i = 0; i <= n; i++) arc.push(at(b0 + ((b1 - b0) * i) / n, r));
    const mid = (b0 + b1) / 2, lab = at(mid + side * (0.5 / r + (b1 - b0) / 2 + 0.22), r + 0.2), lp = R(lab);
    return (
      <g>
        <polyline className={`gk-arc ${cls}`} points={pts(arc)} strokeWidth={3} vectorEffect="non-scaling-stroke" />
        <RinkLabel x={lp.x} y={lp.y} size={0.82}>{`${((b1 - b0) * DEG).toFixed(1)}°`}</RinkLabel>
      </g>
    );
  };

  let body: ReactNode;
  if (isRecovery) {
    const path: Ice[] = [];
    for (let i = 0; i <= 24; i++) path.push(pointOnPath(rec.start, rec.target, state.path, i / 24));
    const a = R(puck), b = R(puck2);
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1, ux = (b.x - a.x) / len, uy = (b.y - a.y) / len;
    const tip = { x: b.x - ux * 0.5, y: b.y - uy * 0.5 }, base = { x: tip.x - ux * 0.9, y: tip.y - uy * 0.9 };
    const late = rec.margin < 0;
    body = (
      <>
        {wedge(puck, 'faint')}
        {wedge(puck2)}
        {shade(puck2, blockEnds(rec.actual, puck2, state.width))}
        {centreLine(puck2)}
        <line className="gk-pass" x1={a.x + ux * 0.5} y1={a.y + uy * 0.5} x2={base.x} y2={base.y} strokeWidth={2} vectorEffect="non-scaling-stroke" />
        <polygon className="gk-pass-head" points={`${tip.x},${tip.y} ${base.x - uy * 0.35},${base.y + ux * 0.35} ${base.x + uy * 0.35},${base.y - ux * 0.35}`} />
        <polyline className="gk-path" points={pts(path)} {...THIN} />
        {block(rec.start, puck, 'ghost')}
        {late ? block(rec.target, puck2, 'target') : null}
        {block(rec.actual, puck2)}
        {keeperHandle(rec.start)}
        {puckMark(puck, 'P1')}
        {puckMark(puck2, 'P2')}
      </>
    );
  } else {
    const o = scene.openings;
    const bl = bearing(puck, postL), br = bearing(puck, postR);
    const short = o.shortSide === 'left' ? 'left' : o.shortSide === 'right' ? 'right' : null;
    body = (
      <>
        {wedge(puck)}
        {shade(puck, scene.ends)}
        {centreLine(puck)}
        {view === 'angles' ? (
          <>
            {angleArc(puck, bl, bl + o.openLeft, short === 'left' ? '' : 'far', -1)}
            {angleArc(puck, br - o.openRight, br, short === 'right' ? '' : 'far', 1)}
            {short ? (
              <>
                <RinkLabel x={g.goalLineX + 1.5} y={(short === 'left' ? -1 : 1) * (hw + 0.5)} size={0.78} anchor={short === 'left' ? 'end' : 'start'}>short side</RinkLabel>
                <RinkLabel x={g.goalLineX + 1.5} y={(short === 'left' ? 1 : -1) * (hw + 0.5)} size={0.78} anchor={short === 'left' ? 'start' : 'end'}>far side</RinkLabel>
              </>
            ) : null}
          </>
        ) : null}
        {block(scene.keeper, puck, '', scene.yaw)}
        {keeperHandle(scene.keeper)}
        {puckMark(puck, 'P')}
      </>
    );
  }

  const underlay = map ? (
    <g>
      {map.cells.map((c) => (
        <rect key={`${c.x},${c.y}`} className="gk-cell" x={c.x - map.step / 2} y={c.y - map.step / 2} width={map.step} height={map.step} fillOpacity={Math.max(0, Math.min(1, c.open)) * 0.92} />
      ))}
    </g>
  ) : undefined;

  return (
    <div data-dragging={dragging} className="gk-top-wrap">
      <Rink
        standard={state.standard} view={view === 'map' ? 'right' : 'right-zone'} vertical className="gk-top"
        ariaLabel={`Top view of the attacking zone, ${g.spec.label} markings: puck, goal and goalkeeper block. Drag the puck or the block, or use the sliders.`}
        underlay={underlay}
        onPointerDown={(p, e) => {
          const h = pick(p, e.pointerType === 'touch');
          if (!h) return;
          drag.current = h; setDragging(true);
          e.currentTarget.setPointerCapture(e.pointerId);
          e.preventDefault();
          apply(h, p);
        }}
        onPointerMove={(p, e) => {
          if (drag.current) apply(drag.current, p);
          else if (onHover && e.pointerType === 'mouse') onHover(toGoalFrame(g, p));
        }}
        onPointerUp={(_p, e) => {
          if (drag.current && e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
          drag.current = null; setDragging(false);
        }}
      >
        {body}
      </Rink>
    </div>
  );
}
