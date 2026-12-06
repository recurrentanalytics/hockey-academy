/** A scenario on the 3D rink: the same positions as the board, with optional velocity vectors and skating trails. */
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { StageView } from '../../../three/StageView.tsx';
import type { RinkStage, StageArrow, StagePlayer, ViewPreset } from '../../../three/stage.ts';
import { frameTimes, sample, totalDuration, velocities, type Sample, type Scenario } from '../engine/model.ts';
import { framePositions } from './Board.tsx';
import { getRink } from '../../../rink/geometry.ts';
import { viewBounds, type RinkView } from '../../../rink/Rink.tsx';
import type { Standard } from '../../../rink/rulebook.ts';

/** Camera for a preset, aimed at the part of the rink the scenario is drawn on. */
export function cameraFor(standard: Standard, rinkView: RinkView, preset: ViewPreset): { position: [number, number, number]; target: [number, number, number] } {
  const g = getRink(standard), b = viewBounds(g, rinkView, 0);
  const cx = (b.x0 + b.x1) / 2, span = b.x1 - b.x0, hw = g.halfWidth, wide = span > 40;
  switch (preset) {
    case 'top': return { position: [cx, wide ? 74 : 50, 0.01], target: [cx, 0, 0] };
    case 'side': return { position: [cx, 3.2, hw + 9], target: [cx, 0.8, 0] };
    case 'perspective': return { position: [cx - span * 0.5, span * 0.42 + 6, hw + span * 0.35], target: [cx, 0, 0] };
    case 'end-right': return { position: [g.halfLength + 9, 7.5, 0], target: [g.goalLineX - 12, 0, 0] };
    case 'end-left': return { position: [-g.halfLength - 9, 7.5, 0], target: [-g.goalLineX + 12, 0, 0] };
    default: return { position: [cx, wide ? 19 : 15, hw + (wide ? 26 : 15)], target: [cx, 0, 1.5] };
  }
}

export interface Stage3DProps {
  scenario: Scenario;
  frame: number;
  sample?: Sample | null;
  now: number;
  view?: ViewPreset;
  vectors?: boolean;
  trails?: boolean;
  marks?: boolean;
  style?: CSSProperties;
  onStage?: (s: RinkStage | null) => void;
}

export function Stage3D({ scenario: s, frame, sample: smp, now, view = 'broadcast', vectors = false, trails = false, marks = true, style, onStage }: Stage3DProps) {
  const [stage, setStage] = useState<RinkStage | null>(null);
  const castKey = useRef('');
  const pos = smp ? smp.pos : framePositions(s, frame);
  const vel = useMemo(() => velocities(s, now), [s, now]);

  // skating trails: each skater's path through the whole sequence, sampled
  const trailArrows = useMemo<StageArrow[]>(() => {
    if (!trails || s.frames.length < 2) return [];
    const T = totalDuration(s), n = Math.max(8, Math.round(T * 5));
    const out: StageArrow[] = [];
    for (const e of s.entities) {
      if (e.kind !== 'player' || e.goalie) continue;
      let prev = sample(s, 0).pos[e.id], run = 0;
      for (let i = 1; i <= n; i++) {
        const p = sample(s, (T * i) / n).pos[e.id];
        if (!prev || !p) continue;
        run += Math.hypot(p.x - prev.x, p.y - prev.y);
        if (run > 2.2 || i === n) { if (run > 0.6) out.push({ from: prev, to: p, kind: 'skate' }); prev = p; run = 0; }
      }
    }
    return out;
  }, [s, trails]);

  useEffect(() => { if (stage) stage.setView(cameraFor(s.standard, s.view, view)); }, [stage, view, s.standard, s.view, s.id]);

  useEffect(() => {
    if (!stage) return;
    const puck = pos.puck;
    const list: StagePlayer[] = s.entities.filter((e) => e.kind === 'player' && pos[e.id]).map((e) => {
      const p = pos[e.id], v = vel[e.id] ?? { x: 0, y: 0 };
      const moving = Math.hypot(v.x, v.y) > 0.4;
      const facing = moving ? Math.atan2(v.y, v.x) : puck ? Math.atan2(puck.y - p.y, puck.x - p.x) : 0;
      return { id: e.id, x: p.x, y: p.y, team: e.team ?? 'A', label: e.role, goalie: e.goalie, facing };
    });
    const key = `${s.id}|${s.standard}|${list.map((p) => `${p.id}:${p.team}:${p.label}:${p.goalie ? 1 : 0}`).join(',')}`;
    if (key !== castKey.current || !stage.movePlayers(list)) { stage.setPlayers(list); castKey.current = key; }
    stage.setPuck(puck ? { x: puck.x, y: puck.y } : null);

    const arrows: StageArrow[] = [...trailArrows];
    if (marks && !smp) {
      const f = s.frames[Math.min(frame, s.frames.length - 1)];
      for (const m of f.marks) if (m.kind !== 'zone') arrows.push({ from: m.from, to: m.to, kind: m.kind === 'carry' ? 'skate' : m.kind });
    }
    if (vectors) for (const p of list) {
      const v = vel[p.id]; if (!v || Math.hypot(v.x, v.y) < 0.4) continue;
      arrows.push({ from: { x: p.x, y: p.y }, to: { x: p.x + v.x * 0.6, y: p.y + v.y * 0.6 }, kind: 'vector' });
    }
    stage.setArrows(arrows);
  }, [stage, s, frame, smp, pos, vel, vectors, marks, trailArrows]);

  return (
    <StageView
      standard={s.standard} style={style}
      ariaLabel={`${s.title} in three dimensions at ${now.toFixed(1)} seconds`}
      onStage={(st) => { castKey.current = ''; setStage(st); onStage?.(st); }}
    />
  );
}

/** Where on the timeline a keyframe sits, as a fraction (for scrub-bar ticks). */
export function frameFractions(s: Scenario): number[] {
  const ts = frameTimes(s), T = ts.at(-1) || 1;
  return ts.map((t) => t / T);
}
