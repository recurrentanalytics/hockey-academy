/** One call that reads a scenario at a keyframe or a moment in time with the laboratory's models. */
import { getRink } from '../../../rink/geometry.ts';
import { controlField, DEFAULT_SKATER, type ControlField, type Mover, type SkaterModel } from './control.ts';
import { assessOutlets, DEFAULT_PASS, pressureOn, type LaneAssessment, type PassModel } from './lanes.ts';
import { frameTimes, sample, velocities, type Scenario } from './model.ts';

export interface ModelSettings { skater: SkaterModel; pass: PassModel; sigma: number; cell: number; includeGoalies: boolean; useVelocities: boolean }
export const DEFAULT_SETTINGS: ModelSettings = { skater: DEFAULT_SKATER, pass: DEFAULT_PASS, sigma: 0.45, cell: 1.5, includeGoalies: false, useVelocities: true };

export interface Analysis {
  t: number;
  movers: Mover[];
  carrier: Mover | null;
  outlets: LaneAssessment[];
  pressure: { t: number; by: string | null } | null;
  control: ControlField;
}

/** Skaters as the models see them at time t (goaltenders excluded unless asked for). */
export function moversAt(s: Scenario, t: number, set: ModelSettings = DEFAULT_SETTINGS): Mover[] {
  const smp = sample(s, t), vel = set.useVelocities ? velocities(s, t) : {};
  return s.entities
    .filter((e) => e.kind === 'player' && e.team && (set.includeGoalies || !e.goalie) && smp.pos[e.id])
    .map((e) => ({ id: e.id, team: e.team!, p: smp.pos[e.id], v: vel[e.id] ?? { x: 0, y: 0 } }));
}

/** `at` is a keyframe index; pass `{ t }` for an arbitrary moment. */
export function analyse(s: Scenario, at: number | { t: number }, set: ModelSettings = DEFAULT_SETTINGS, withControl = true): Analysis {
  const t = typeof at === 'number' ? frameTimes(s)[Math.max(0, Math.min(at, s.frames.length - 1))] ?? 0 : at.t;
  const g = getRink(s.standard);
  const movers = moversAt(s, t, set);
  const smp = sample(s, t);
  const carrierId = typeof at === 'number' ? s.frames[Math.max(0, Math.min(at, s.frames.length - 1))]?.carrier : smp.carrier;
  const carrier = movers.find((m) => m.id === carrierId) ?? null;
  const outlets = carrier ? assessOutlets(carrier, movers, set.skater, set.pass) : [];
  const pressure = carrier ? pressureOn(carrier, movers, set.skater) : null;
  const control = withControl ? controlField(g, movers, set.skater, { cell: set.cell, sigma: set.sigma }) : { cell: set.cell, cells: [], shareA: { all: 0.5, left: 0.5, neutral: 0.5, right: 0.5 } };
  return { t, movers, carrier, outlets, pressure, control };
}
