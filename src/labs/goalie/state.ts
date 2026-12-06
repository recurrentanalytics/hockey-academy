/** The laboratory's state and everything derived from it. Pure TypeScript: the UI only draws what this returns. */
import { getRink, goalMouthAngle, halfWidthAt, type RinkGeometry } from '../../rink/geometry.ts';
import type { Standard } from '../../rink/rulebook.ts';
import { blockEnds, centreLine, offsetAlongGoalLine, openings, positionFor, type Openings, type PositionRule } from './engine/angles.ts';
import { creaseOf, mouthOf, toRink } from './engine/frame.ts';
import { buildSilhouette, castShadow, magnification, PRESETS, type Preset, type ShadowResult, type SilhouetteSpec } from './engine/projection.ts';
import { recovery, type PathKind, type RecoveryResult } from './engine/recovery.ts';
import type { Ice, Mouth, Puck, UprightShape } from './engine/types.ts';

export type ViewId = 'shadow' | 'angles' | 'recovery' | 'map';
export const VIEWS: { value: ViewId; label: string; title: string }[] = [
  { value: 'shadow', label: 'Shadow', title: 'Central projection: the shadow on the goal plane' },
  { value: 'angles', label: 'Angles', title: 'Angle play: centre line, short side, far side' },
  { value: 'recovery', label: 'Recovery', title: 'The price of depth after a pass' },
  { value: 'map', label: 'Map', title: 'Open net from every point of the zone' },
];
export const isView = (v: string | undefined): v is ViewId => VIEWS.some((x) => x.value === v);

export type Policy = 'depth' | 'crease' | 'arc';

export interface LabState {
  standard: Standard;
  /** puck positions in the goal frame (metres): u along the goal line, d in front of it */
  puck: Ice;
  puck2: Ice;
  /** height of release, m */
  h: number;
  preset: Preset;
  width: number;
  height: number;
  hands: boolean;
  reach: number;
  /** locked on angle and square: offset and yaw are ignored */
  lock: boolean;
  policy: Policy;
  depth: number;   // g, for policy 'depth'
  rho: number;     // for policy 'arc'
  offset: number;  // e, along the goal line
  yaw: number;     // degrees away from square
  /* assumed pass and movement model */
  passSpeed: number;
  releaseDelay: number;
  reaction: number;
  accel: number;
  topSpeed: number;
  path: PathKind;
}

/** Neutral round defaults. Every movement number is an assumption for the student to change. */
export const DEFAULT_STATE: LabState = {
  standard: 'NHL',
  puck: { u: 3, d: 9 },
  puck2: { u: -5, d: 7 },
  h: 0,
  preset: 'block', width: PRESETS.block.width, height: PRESETS.block.height, hands: false, reach: 0.2,
  lock: true, policy: 'depth', depth: 1.2, rho: 1.5, offset: 0, yaw: 0,
  passSpeed: 15, releaseDelay: 0, reaction: 0.2, accel: 5, topSpeed: 3, path: 'straight',
};

export const CLEARANCE = 0.3;
export const MAX_DEPTH = 4;

export function silhouetteOf(s: LabState): SilhouetteSpec {
  return {
    width: s.width, height: s.height,
    extension: s.hands ? { reach: s.reach, low: 0.45 * s.height, high: 0.75 * s.height } : null,
  };
}

/** The positioning rule in force. `withOffset` lets the manual displacement e through (shadow, angles, map). */
export function ruleOf(s: LabState, g: RinkGeometry, withOffset: boolean): PositionRule {
  if (s.policy === 'crease') return { kind: 'crease', ...creaseOf(g) };
  if (s.policy === 'arc') return { kind: 'arc', rho: s.rho };
  return { kind: 'depth', g: s.depth, e: withOffset && !s.lock ? s.offset : 0 };
}
export function ruleLabel(s: LabState): string {
  if (s.policy === 'crease') return 'on angle at the top of the crease';
  if (s.policy === 'arc') return `on angle on an arc of radius ${s.rho.toFixed(2)} m about the goal centre`;
  const e = !s.lock && Math.abs(s.offset) > 0.005 ? `, displaced ${Math.abs(s.offset).toFixed(2)} m to the shooter's ${s.offset > 0 ? 'right' : 'left'}` : ', on angle';
  return `at depth g = ${s.depth.toFixed(2)} m${e}`;
}

export interface Scene {
  g: RinkGeometry;
  mouth: Mouth;
  puck: Puck;
  puck2: Puck;
  silhouette: SilhouetteSpec;
  /** rule with the manual offset (for the shot from P) and without it (recovery) */
  rule: PositionRule;
  ruleOnAngle: PositionRule;
  /** the goalkeeper for the shot from P */
  keeper: Ice;
  yaw: number;
  shapes: UprightShape[];
  shadow: ShadowResult;
  ends: [Ice, Ice];
  openings: Openings;
  D: number;
  gEff: number;
  eEff: number;
  magnification: number;
  distance: number;
  offCentreDeg: number;
  mouthAngleDeg: number;
  recovery: RecoveryResult;
}

export function buildScene(s: LabState): Scene {
  const g = getRink(s.standard), mouth = mouthOf(g);
  const puck: Puck = { ...s.puck, h: s.h }, puck2: Puck = { ...s.puck2, h: s.h };
  const silhouette = silhouetteOf(s);
  const rule = ruleOf(s, g, true), ruleOnAngle = ruleOf(s, g, false);
  const keeper = positionFor(rule, puck, CLEARANCE);
  const yaw = s.lock ? 0 : s.yaw;
  const shapes = buildSilhouette(silhouette, keeper, puck, yaw);
  const shadow = castShadow(puck, shapes, mouth);
  const ends = blockEnds(keeper, puck, silhouette.width, yaw);
  const cl = centreLine(puck);
  return {
    g, mouth, puck, puck2, silhouette, rule, ruleOnAngle, keeper, yaw, shapes, shadow, ends,
    openings: openings(puck, ends, mouth),
    D: puck.d, gEff: keeper.d, eEff: offsetAlongGoalLine(puck, keeper),
    magnification: magnification(puck.d, keeper.d),
    distance: cl.length, offCentreDeg: cl.offCentreDeg,
    mouthAngleDeg: goalMouthAngle(g, toRink(g, puck), 1),
    recovery: recovery({
      p1: puck, p2: puck2, passSpeed: s.passSpeed, releaseDelay: s.releaseDelay, rule: ruleOnAngle,
      movement: { reaction: s.reaction, accel: s.accel, topSpeed: s.topSpeed }, path: s.path,
      silhouette, mouth, clearance: CLEARANCE,
    }),
  };
}

/** Keep a puck (goal frame) on the ice, in front of the goal line and inside the drawn zone. */
export function clampPuck(g: RinkGeometry, q: Ice, minD = 0.6): Ice {
  const maxD = g.goalLineX - g.blueLineX + 2;
  const d = Math.min(maxD, Math.max(minD, q.d));
  // half-width of the sheet at this x, less a little room from the boards
  const lim = Math.max(0, halfWidthAt(g, g.goalLineX - d) - 0.3);
  return { u: Math.min(lim, Math.max(-lim, q.u)), d };
}

/** A saved setup: the whole state and the student's note. Small and readable on disk. */
export interface GoalieSetup {
  id: string;
  savedAt: string;
  title: string;
  note: string;
  view: ViewId;
  state: LabState;
  /** headline numbers at the time of saving, for the list (recomputed on load) */
  summary: { covered: number; magnification: number; depth: number };
}

/** Accept a stored state defensively: unknown or missing fields fall back to the defaults. */
export function reviveState(raw: unknown): LabState {
  const out: LabState = { ...DEFAULT_STATE, puck: { ...DEFAULT_STATE.puck }, puck2: { ...DEFAULT_STATE.puck2 } };
  if (!raw || typeof raw !== 'object') return out;
  const r = raw as Record<string, unknown>;
  const num = (k: keyof LabState) => { if (typeof r[k] === 'number' && Number.isFinite(r[k])) (out as unknown as Record<string, unknown>)[k] = r[k]; };
  (['h', 'width', 'height', 'reach', 'depth', 'rho', 'offset', 'yaw', 'passSpeed', 'releaseDelay', 'reaction', 'accel', 'topSpeed'] as const).forEach(num);
  if (r.standard === 'NHL' || r.standard === 'IIHF') out.standard = r.standard;
  if (r.preset === 'block' || r.preset === 'butterfly' || r.preset === 'standing') out.preset = r.preset;
  if (r.policy === 'depth' || r.policy === 'crease' || r.policy === 'arc') out.policy = r.policy;
  if (r.path === 'straight' || r.path === 'arc') out.path = r.path;
  if (typeof r.hands === 'boolean') out.hands = r.hands;
  if (typeof r.lock === 'boolean') out.lock = r.lock;
  const pt = (v: unknown): Ice | null => {
    const p = v as { u?: unknown; d?: unknown } | null;
    return p && typeof p.u === 'number' && typeof p.d === 'number' && Number.isFinite(p.u) && Number.isFinite(p.d) ? { u: p.u, d: p.d } : null;
  };
  out.puck = pt(r.puck) ?? out.puck; out.puck2 = pt(r.puck2) ?? out.puck2;
  return out;
}
