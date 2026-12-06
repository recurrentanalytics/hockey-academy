/**
 * Scenario model of the Tactical Rink Laboratory (shared with the Drill Designer and the 3D Lab).
 * A scenario is a cast of entities and a list of keyframes; everything between keyframes is interpolation.
 * Scenarios are ILLUSTRATIVE TACTICAL MODELS (coaching convention drawn to scale), not recordings of play.
 */
import type { Pt, Side } from '../../../rink/geometry.ts';
import { getRink } from '../../../rink/geometry.ts';
import type { Standard } from '../../../rink/rulebook.ts';
import type { RinkView } from '../../../rink/Rink.tsx';

export type Team = 'A' | 'B';
export type EntityKind = 'player' | 'puck' | 'cone' | 'net' | 'pucks';
export interface Entity { id: string; kind: EntityKind; team?: Team; role?: string; goalie?: boolean }

export type MarkKind = 'skate' | 'carry' | 'pass' | 'shot' | 'zone';
export interface Mark { id: string; kind: MarkKind; from: Pt; to: Pt; via?: Pt; text?: string }

export interface Frame {
  id: string;
  /** seconds taken to arrive at this frame from the previous one (ignored for the first frame) */
  duration: number;
  pos: Record<string, Pt>;
  /** entity that has the puck in this frame (the puck then travels with it), or null for a loose puck */
  carrier: string | null;
  marks: Mark[];
  title: string;
  note: string;
}

export interface DrillSheet {
  objective: string; difficulty: 'introductory' | 'intermediate' | 'advanced';
  ageGroup: string; duration: string; equipment: string;
  progressions: string[]; coachingPoints: string[]; commonMistakes: string[];
}

export interface Scenario {
  id: string;
  kind: 'scenario' | 'drill';
  title: string;
  family: string;                 // e.g. "Forecheck", "Power play"
  standard: Standard;
  view: RinkView;
  /** the direction team A attacks (+1 = towards the right goal) */
  attackA: Side;
  summary: string;
  principles: string[];
  vulnerabilities: string[];
  questions: string[];
  entities: Entity[];
  frames: Frame[];
  notes: string;                  // the student's coaching notes
  origin: 'library' | 'student';
  drill?: DrillSheet;
  createdAt?: string; updatedAt?: string;
}

/* ---------- time and interpolation ---------- */

export function frameTimes(s: Scenario): number[] {
  const out: number[] = []; let t = 0;
  s.frames.forEach((f, i) => { if (i > 0) t += Math.max(0.05, f.duration); out.push(t); });
  return out;
}
export const totalDuration = (s: Scenario) => frameTimes(s).at(-1) ?? 0;

const ease = (u: number) => u * u * (3 - 2 * u); // smoothstep: players start and stop, they do not teleport

export interface Sample {
  t: number;
  /** index of the keyframe at or before t, and progress towards the next */
  index: number; progress: number;
  pos: Record<string, Pt>;
  carrier: string | null;
}

/** Positions of every entity at time t. The puck rides with its carrier; a pass is the puck leaving one carrier for the next. */
export function sample(s: Scenario, t: number): Sample {
  const times = frameTimes(s);
  if (!s.frames.length) return { t: 0, index: 0, progress: 0, pos: {}, carrier: null };
  const T = Math.max(0, Math.min(t, times.at(-1) ?? 0));
  let i = 0;
  while (i < times.length - 1 && T >= times[i + 1]) i++;
  const a = s.frames[i], b = s.frames[Math.min(i + 1, s.frames.length - 1)];
  const span = i < times.length - 1 ? times[i + 1] - times[i] : 1;
  const raw = i < times.length - 1 ? (T - times[i]) / span : 0;
  const u = ease(raw);
  const pos: Record<string, Pt> = {};
  for (const e of s.entities) {
    const pa = a.pos[e.id] ?? b.pos[e.id], pb = b.pos[e.id] ?? pa;
    if (!pa) continue;
    pos[e.id] = { x: pa.x + (pb.x - pa.x) * u, y: pa.y + (pb.y - pa.y) * u };
  }
  // the puck: with its carrier, or in flight between carriers (linear in time: a pass does not ease)
  const puck = s.entities.find((e) => e.kind === 'puck');
  if (puck) {
    const from = puckAt(a, puck.id), to = puckAt(b, puck.id);
    if (a.carrier && a.carrier === b.carrier && pos[a.carrier]) pos[puck.id] = offsetPuck(pos[a.carrier]);
    else if (from && to) {
      // leave the passer's stick early in the interval, arrive before the frame ends
      const k = Math.max(0, Math.min(1, (raw - 0.15) / 0.6));
      const start = a.carrier && pos[a.carrier] && k === 0 ? offsetPuck(pos[a.carrier]) : from;
      const end = b.carrier && pos[b.carrier] && k === 1 ? offsetPuck(pos[b.carrier]) : to;
      pos[puck.id] = { x: start.x + (end.x - start.x) * k, y: start.y + (end.y - start.y) * k };
    }
  }
  return { t: T, index: i, progress: raw, pos, carrier: raw < 0.2 ? a.carrier : raw > 0.75 ? b.carrier : a.carrier === b.carrier ? a.carrier : null };
}

const offsetPuck = (p: Pt): Pt => ({ x: p.x + 0.55, y: p.y + 0.55 });
/** Where the puck is in a keyframe: on its carrier's stick, or at its own stored position. */
export function puckAt(f: Frame, puckId: string): Pt | undefined {
  if (f.carrier && f.pos[f.carrier]) return offsetPuck(f.pos[f.carrier]);
  return f.pos[puckId];
}

/** Velocities (m/s) by central difference of the interpolated motion. */
export function velocities(s: Scenario, t: number, h = 0.08): Record<string, Pt> {
  const T = totalDuration(s);
  const t0 = Math.max(0, t - h), t1 = Math.min(T, t + h);
  const out: Record<string, Pt> = {};
  if (t1 <= t0) { for (const e of s.entities) out[e.id] = { x: 0, y: 0 }; return out; }
  const a = sample(s, t0).pos, b = sample(s, t1).pos;
  for (const e of s.entities) {
    const pa = a[e.id], pb = b[e.id];
    out[e.id] = pa && pb ? { x: (pb.x - pa.x) / (t1 - t0), y: (pb.y - pa.y) / (t1 - t0) } : { x: 0, y: 0 };
  }
  return out;
}

/* ---------- editing helpers (pure) ---------- */

let seq = 0;
export const uid = (p: string) => `${p}${Date.now().toString(36)}${(seq++).toString(36)}`;

export function blankScenario(kind: Scenario['kind'], standard: Standard): Scenario {
  const puck: Entity = { id: 'puck', kind: 'puck' };
  return {
    id: uid(kind === 'drill' ? 'drill-' : 'scn-'), kind, title: kind === 'drill' ? 'Untitled drill' : 'Untitled scenario', family: 'Own work',
    standard, view: kind === 'drill' ? 'full' : 'right', attackA: 1, summary: '', principles: [], vulnerabilities: [], questions: [],
    entities: [puck], frames: [{ id: uid('f'), duration: 2, pos: { puck: { x: kind === 'drill' ? 0 : 15, y: 0 } }, carrier: null, marks: [], title: '', note: '' }],
    notes: '', origin: 'student',
    drill: kind === 'drill' ? { objective: '', difficulty: 'introductory', ageGroup: '', duration: '', equipment: '', progressions: [], coachingPoints: [], commonMistakes: [] } : undefined,
  };
}

export function addEntity(s: Scenario, e: Omit<Entity, 'id'>, at: Pt): Scenario {
  const id = uid(e.kind === 'player' ? (e.team ?? 'P') : e.kind[0]);
  return { ...s, entities: [...s.entities, { ...e, id }], frames: s.frames.map((f) => ({ ...f, pos: { ...f.pos, [id]: at } })) };
}
export function removeEntity(s: Scenario, id: string): Scenario {
  return {
    ...s, entities: s.entities.filter((e) => e.id !== id),
    frames: s.frames.map((f) => { const { [id]: _gone, ...pos } = f.pos; return { ...f, pos, carrier: f.carrier === id ? null : f.carrier }; }),
  };
}
export function moveEntity(s: Scenario, frame: number, id: string, to: Pt): Scenario {
  return { ...s, frames: s.frames.map((f, i) => (i === frame ? { ...f, pos: { ...f.pos, [id]: to } } : f)) };
}
export function patchFrame(s: Scenario, frame: number, patch: Partial<Frame>): Scenario {
  return { ...s, frames: s.frames.map((f, i) => (i === frame ? { ...f, ...patch } : f)) };
}
/** Insert a copy of `frame` after it: the usual way to build the next step of a sequence. */
export function duplicateFrame(s: Scenario, frame: number): Scenario {
  const f = s.frames[frame];
  const copy: Frame = { ...f, id: uid('f'), pos: { ...f.pos }, marks: [], title: '', note: '', duration: 2 };
  return { ...s, frames: [...s.frames.slice(0, frame + 1), copy, ...s.frames.slice(frame + 1)] };
}
export function deleteFrame(s: Scenario, frame: number): Scenario {
  if (s.frames.length <= 1) return s;
  return { ...s, frames: s.frames.filter((_, i) => i !== frame) };
}
export function addMark(s: Scenario, frame: number, m: Omit<Mark, 'id'>): Scenario {
  return patchFrame(s, frame, { marks: [...s.frames[frame].marks, { ...m, id: uid('m') }] });
}
export function removeMark(s: Scenario, frame: number, id: string): Scenario {
  return patchFrame(s, frame, { marks: s.frames[frame].marks.filter((m) => m.id !== id) });
}

/**
 * Redraw a scenario on another rink standard. Positions are mapped zone by zone
 * (behind the goal line · end zone · neutral zone, and across the width), so a player on the
 * goal line stays on the goal line and a player on the blue line stays on the blue line.
 */
export function adaptScenario(s: Scenario, to: Standard): Scenario {
  if (s.standard === to) return s;
  const a = getRink(s.standard), b = getRink(to);
  const map = (p: Pt): Pt => {
    const ax = Math.abs(p.x), sx = Math.sign(p.x) || 1;
    let x: number;
    if (ax <= a.blueLineX) x = (ax / a.blueLineX) * b.blueLineX;
    else if (ax <= a.goalLineX) x = b.blueLineX + ((ax - a.blueLineX) / (a.goalLineX - a.blueLineX)) * (b.goalLineX - b.blueLineX);
    else x = b.goalLineX + ((ax - a.goalLineX) / (a.halfLength - a.goalLineX)) * (b.halfLength - b.goalLineX);
    return { x: sx * x, y: (p.y / a.halfWidth) * b.halfWidth };
  };
  return {
    ...s, standard: to,
    frames: s.frames.map((f) => ({
      ...f, pos: Object.fromEntries(Object.entries(f.pos).map(([k, p]) => [k, map(p)])),
      marks: f.marks.map((m) => ({ ...m, from: map(m.from), to: map(m.to), via: m.via ? map(m.via) : undefined })),
    })),
  };
}

export const playersOf = (s: Scenario, team?: Team) => s.entities.filter((e) => e.kind === 'player' && (!team || e.team === team));
export const puckOf = (s: Scenario) => s.entities.find((e) => e.kind === 'puck');
