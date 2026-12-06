/**
 * The tactical board: a scenario drawn on the rink, with editing by pointer and the model overlays.
 * Shared by the Tactical Rink Laboratory, the Drill Designer, lesson figures and the Exhibition.
 */
import { useRef, useState, type ReactNode } from 'react';
import { Rink, RinkLabel, type RinkView } from '../../../rink/Rink.tsx';
import { clampToRink, getRink, type Pt } from '../../../rink/geometry.ts';
import {
  addEntity, addMark, moveEntity, patchFrame, puckAt, removeEntity, removeMark,
  type Entity, type Mark, type MarkKind, type Sample, type Scenario,
} from '../engine/model.ts';
import type { Analysis } from '../engine/analyse.ts';

export type Tool = 'move' | 'skate' | 'carry' | 'pass' | 'shot' | 'erase' | 'add-A' | 'add-B' | 'add-cone' | 'add-net' | 'add-pucks';

export interface BoardShow { control: boolean; lanes: boolean; marks: boolean; labels: boolean }
export const SHOW_PLAIN: BoardShow = { control: false, lanes: false, marks: true, labels: true };

export interface BoardProps {
  scenario: Scenario;
  frame: number;
  /** interpolated positions while playing or scrubbing (the board is then read-only) */
  sample?: Sample | null;
  view?: RinkView;
  vertical?: boolean;
  show?: BoardShow;
  analysis?: Analysis | null;
  tool?: Tool;
  editable?: boolean;
  selected?: string | null;
  onSelect?: (id: string | null) => void;
  /** called once when a gesture starts, before the first change: the place to take an undo snapshot */
  onBegin?: () => void;
  onChange?: (s: Scenario) => void;
  className?: string;
  children?: ReactNode;
}

const R_PLAYER = 0.95;
const d2 = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);

function segDist(p: Pt, a: Pt, b: Pt): number {
  const vx = b.x - a.x, vy = b.y - a.y, L2 = vx * vx + vy * vy;
  const u = L2 ? Math.max(0, Math.min(1, ((p.x - a.x) * vx + (p.y - a.y) * vy) / L2)) : 0;
  return Math.hypot(p.x - (a.x + vx * u), p.y - (a.y + vy * u));
}

/** Positions as drawn for a keyframe: the puck sits on its carrier's stick. */
export function framePositions(s: Scenario, frame: number): Record<string, Pt> {
  const f = s.frames[Math.max(0, Math.min(frame, s.frames.length - 1))];
  const pos = { ...f.pos };
  for (const e of s.entities) if (e.kind === 'puck') { const p = puckAt(f, e.id); if (p) pos[e.id] = p; }
  return pos;
}

function nextRole(s: Scenario, team: 'A' | 'B'): string {
  const used = new Set(s.entities.filter((e) => e.team === team).map((e) => e.role));
  for (let n = 1; n < 40; n++) if (!used.has(String(n))) return String(n);
  return '?';
}

/* ---------- marks (hockey diagram conventions) ---------- */

function head(from: Pt, to: Pt, size = 0.95): string {
  const a = Math.atan2(to.y - from.y, to.x - from.x), w = 0.42;
  const p = (ang: number, r: number) => `${(to.x + Math.cos(ang) * r).toFixed(2)},${(to.y + Math.sin(ang) * r).toFixed(2)}`;
  return `${to.x.toFixed(2)},${to.y.toFixed(2)} ${p(a + Math.PI - w, size)} ${p(a + Math.PI + w, size)}`;
}
function wavy(from: Pt, to: Pt): string {
  const L = d2(from, to); if (L < 0.01) return '';
  const ux = (to.x - from.x) / L, uy = (to.y - from.y) / L, nx = -uy, ny = ux;
  const run = Math.max(0, L - 1.1); // the last metre is straight, so the arrowhead reads
  const n = Math.max(8, Math.round(run * 6));
  let d = `M${from.x.toFixed(2)} ${from.y.toFixed(2)}`;
  for (let i = 1; i <= n; i++) {
    const x = (run * i) / n, a = Math.sin((x / 1.5) * 2 * Math.PI) * 0.34 * Math.min(1, x, run - x + 0.2);
    d += ` L${(from.x + ux * x + nx * a).toFixed(2)} ${(from.y + uy * x + ny * a).toFixed(2)}`;
  }
  return `${d} L${to.x.toFixed(2)} ${to.y.toFixed(2)}`;
}
function shorten(from: Pt, to: Pt, by: number): Pt {
  const L = d2(from, to); if (L <= by) return from;
  return { x: to.x - ((to.x - from.x) / L) * by, y: to.y - ((to.y - from.y) / L) * by };
}

export function MarkShape({ m, preview }: { m: Omit<Mark, 'id'>; preview?: boolean }) {
  const cls = `tb-mark ${m.kind}${preview ? ' preview' : ''}`;
  const tip = shorten(m.from, m.to, 0.5);
  if (m.kind === 'carry') return <g className={cls}><path d={wavy(m.from, tip)} /><polygon points={head(m.from, m.to)} /></g>;
  if (m.kind === 'shot') {
    const L = d2(m.from, m.to) || 1, nx = (-(m.to.y - m.from.y) / L) * 0.2, ny = ((m.to.x - m.from.x) / L) * 0.2;
    return (
      <g className={cls}>
        <line x1={m.from.x + nx} y1={m.from.y + ny} x2={tip.x + nx} y2={tip.y + ny} />
        <line x1={m.from.x - nx} y1={m.from.y - ny} x2={tip.x - nx} y2={tip.y - ny} />
        <polygon points={head(m.from, m.to, 1.15)} />
      </g>
    );
  }
  return <g className={cls}><line x1={m.from.x} y1={m.from.y} x2={tip.x} y2={tip.y} /><polygon points={head(m.from, m.to)} /></g>;
}

/* ---------- pieces ---------- */

function Piece({ e, p, selected, carrier, label }: { e: Entity; p: Pt; selected: boolean; carrier: boolean; label: boolean }) {
  if (e.kind === 'puck') return <circle className="tb-puck" cx={p.x} cy={p.y} r={0.34} />;
  if (e.kind === 'cone') return <polygon className="tb-cone" points={`${p.x},${p.y - 0.6} ${p.x + 0.55},${p.y + 0.45} ${p.x - 0.55},${p.y + 0.45}`} />;
  if (e.kind === 'pucks') return <g className="tb-puck">{[[-0.35, -0.2], [0.3, -0.3], [0, 0.3], [0.5, 0.25], [-0.5, 0.35]].map(([dx, dy], i) => <circle key={i} cx={p.x + dx} cy={p.y + dy} r={0.2} />)}</g>;
  if (e.kind === 'net') return <path className="tb-net" d={`M${p.x - 0.5} ${p.y - 0.91} h0.9 a0.5 0.5 0 0 1 0.5 0.5 v0.82 a0.5 0.5 0 0 1 -0.5 0.5 h-0.9 z`} />;
  const cls = `tb-player team-${e.team ?? 'A'}${selected ? ' selected' : ''}${carrier ? ' carrier' : ''}`;
  return (
    <g className={cls}>
      {selected ? <circle className="tb-ring" cx={p.x} cy={p.y} r={R_PLAYER + 0.42} /> : null}
      {e.goalie
        ? <rect x={p.x - R_PLAYER} y={p.y - R_PLAYER} width={R_PLAYER * 2} height={R_PLAYER * 2} rx={0.32} className="tb-body" />
        : <circle cx={p.x} cy={p.y} r={R_PLAYER} className="tb-body" />}
      {label && e.role ? <RinkLabel x={p.x} y={p.y + 0.05} size={e.role.length > 2 ? 0.66 : 0.82}>{e.role}</RinkLabel> : null}
    </g>
  );
}

/* ---------- the board ---------- */

type Drag =
  | { kind: 'move'; id: string; begun: boolean }
  | { kind: 'mark'; mark: MarkKind; from: Pt };

export function Board({
  scenario: s, frame, sample, view, vertical, show = SHOW_PLAIN, analysis, tool = 'move', editable = false,
  selected = null, onSelect, onBegin, onChange, className = '', children,
}: BoardProps) {
  const g = getRink(s.standard);
  const fi = Math.max(0, Math.min(frame, s.frames.length - 1));
  const f = s.frames[fi];
  const live = !!sample;
  const pos = sample ? sample.pos : framePositions(s, fi);
  const carrier = sample ? sample.carrier : f.carrier;
  const canEdit = editable && !live && !!onChange;
  const drag = useRef<Drag | null>(null);
  const [preview, setPreview] = useState<Omit<Mark, 'id'> | null>(null);

  const pick = (p: Pt, reach = 1.35): Entity | null => {
    let best: Entity | null = null, bd = reach;
    for (const e of s.entities) {
      const q = pos[e.id]; if (!q) continue;
      const dd = d2(p, q) - (e.kind === 'puck' ? 0.45 : 0); // the puck wins when it lies on a player
      if (dd < bd) { bd = dd; best = e; }
    }
    return best;
  };
  const snap = (p: Pt): Pt => { const e = pick(p, 1.1); return e && e.kind === 'player' ? f.pos[e.id] : p; };

  const down = (p: Pt, ev: React.PointerEvent<SVGSVGElement>) => {
    if (!canEdit) { if (!live) onSelect?.(pick(p)?.id ?? null); return; }
    ev.currentTarget.setPointerCapture(ev.pointerId);
    const inside = clampToRink(g, p, 0.4);
    if (tool === 'move') {
      const e = pick(p);
      onSelect?.(e?.id ?? null);
      if (e) drag.current = { kind: 'move', id: e.id, begun: false };
    } else if (tool === 'skate' || tool === 'carry' || tool === 'pass' || tool === 'shot') {
      const from = snap(inside);
      drag.current = { kind: 'mark', mark: tool, from };
      setPreview({ kind: tool, from, to: from });
    } else if (tool === 'erase') {
      const m = f.marks.find((k) => segDist(p, k.from, k.to) < 0.9);
      if (m) { onBegin?.(); onChange!(removeMark(s, fi, m.id)); return; }
      const e = pick(p, 1.2);
      if (e && e.kind !== 'puck') { onBegin?.(); onChange!(removeEntity(s, e.id)); onSelect?.(null); }
    } else {
      onBegin?.();
      const next =
        tool === 'add-A' || tool === 'add-B'
          ? addEntity(s, { kind: 'player', team: tool === 'add-A' ? 'A' : 'B', role: nextRole(s, tool === 'add-A' ? 'A' : 'B') }, inside)
          : addEntity(s, { kind: tool === 'add-cone' ? 'cone' : tool === 'add-net' ? 'net' : 'pucks' }, inside);
      onChange!(next);
      onSelect?.(next.entities.at(-1)!.id);
    }
  };
  const move = (p: Pt) => {
    const d = drag.current; if (!d || !canEdit) return;
    if (d.kind === 'mark') { setPreview({ kind: d.mark, from: d.from, to: clampToRink(g, p, 0.2) }); return; }
    if (!d.begun) { d.begun = true; onBegin?.(); }
    const to = clampToRink(g, p, 0.5);
    const e = s.entities.find((x) => x.id === d.id);
    if (e?.kind === 'puck') onChange!(patchFrame(moveEntity(s, fi, d.id, to), fi, { carrier: null }));
    else onChange!(moveEntity(s, fi, d.id, to));
  };
  const up = (p: Pt) => {
    const d = drag.current; drag.current = null;
    if (!d || !canEdit) return;
    if (d.kind === 'mark') {
      setPreview(null);
      const to = d.mark === 'pass' ? snap(clampToRink(g, p, 0.2)) : clampToRink(g, p, 0.2);
      if (d2(d.from, to) > 1) { onBegin?.(); onChange!(addMark(s, fi, { kind: d.mark, from: d.from, to })); }
      return;
    }
    // a puck dropped on a player is that player's puck
    const e = s.entities.find((x) => x.id === d.id);
    if (e?.kind === 'puck' && d.begun) {
      const here = f.pos[e.id];
      const owner = s.entities.find((x) => x.kind === 'player' && f.pos[x.id] && d2(f.pos[x.id], here) < 1.3);
      if (owner) onChange!(patchFrame(s, fi, { carrier: owner.id }));
    }
  };

  const underlay = show.control && analysis?.control.cells.length ? (
    <g className="tb-control">
      {analysis.control.cells.map((c, i) => {
        const k = Math.abs(c.a - 0.5) * 2;
        if (k < 0.06) return null;
        const half = analysis.control.cell / 2;
        return <rect key={i} x={c.x - half} y={c.y - half} width={analysis.control.cell + 0.03} height={analysis.control.cell + 0.03} className={c.a > 0.5 ? 'a' : 'b'} opacity={k * 0.46} />;
      })}
    </g>
  ) : null;

  const players = s.entities.filter((e) => e.kind === 'player');
  const props = s.entities.filter((e) => e.kind !== 'player' && e.kind !== 'puck');
  const pucks = s.entities.filter((e) => e.kind === 'puck');

  return (
    <Rink
      standard={s.standard} view={view ?? s.view} vertical={vertical} underlay={underlay}
      className={`tb-board ${canEdit ? `tool-${tool}` : ''} ${className}`}
      ariaLabel={`${s.title}: ${f.title || `frame ${fi + 1}`}`}
      onPointerDown={down} onPointerMove={move} onPointerUp={up}
    >
      {show.marks && !live ? f.marks.map((m) => <MarkShape key={m.id} m={m} />) : null}
      {show.lanes && analysis?.carrier ? (
        <g className="tb-lanes">
          {analysis.outlets.map((o) => {
            return (
              <g key={o.to} className={`lane ${o.verdict}`}>
                <line x1={o.from.x} y1={o.from.y} x2={o.target.x} y2={o.target.y} />
                {o.verdict !== 'open' ? <circle cx={o.at.x} cy={o.at.y} r={0.55} /> : null}
              </g>
            );
          })}
        </g>
      ) : null}
      {props.map((e) => (pos[e.id] ? <Piece key={e.id} e={e} p={pos[e.id]} selected={selected === e.id} carrier={false} label={false} /> : null))}
      {players.map((e) => (pos[e.id] ? <Piece key={e.id} e={e} p={pos[e.id]} selected={selected === e.id} carrier={carrier === e.id} label={show.labels} /> : null))}
      {pucks.map((e) => (pos[e.id] ? <Piece key={e.id} e={e} p={pos[e.id]} selected={selected === e.id} carrier={false} label={false} /> : null))}
      {show.lanes && analysis?.carrier ? (
        <g className="tb-lanes tb-lane-labels">
          {(() => {
            // each label sits on its lane where it is clearest of the pieces and of the labels already placed
            // a label is about 3.6 m wide and 1.1 m high on the ice; 1 or more means clear
            const pieces = players.filter((e) => pos[e.id]).map((e) => pos[e.id]);
            const labels: { x: number; y: number }[] = [];
            return analysis.outlets.map((o) => {
              let best = { x: o.from.x, y: o.from.y }, clear = -1;
              for (const u of [0.5, 0.4, 0.6, 0.3, 0.7, 0.22, 0.78, 0.15, 0.85]) {
                const x = o.from.x + (o.target.x - o.from.x) * u, y = o.from.y + (o.target.y - o.from.y) * u;
                const d = Math.min(
                  ...pieces.map((p) => Math.hypot((p.x - x) / 2.6, (p.y - y) / 1.4)),
                  ...labels.map((p) => Math.hypot((p.x - x) / 3.8, (p.y - y) / 1.2)),
                );
                if (d > clear + 0.02) { clear = d; best = { x, y }; }
                if (d > 1.15) break;
              }
              labels.push(best);
              const shown = Math.abs(o.margin) < 0.05 ? '±0.0' : `${o.margin > 0 ? '+' : '−'}${Math.abs(o.margin).toFixed(1)}`;
              return <RinkLabel key={o.to} x={best.x} y={best.y} size={0.9}>{`${shown} s`}</RinkLabel>;
            });
          })()}
        </g>
      ) : null}
      {preview ? <MarkShape m={preview} preview /> : null}
      {children}
    </Rink>
  );
}
