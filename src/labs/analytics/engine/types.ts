/**
 * Shared vocabulary of the Analytics Workbench engines.
 *
 * A dataset is a list of shot events in rink metres (origin at centre ice). Every event is stored
 * NORMALISED: the shooting team attacks the goal at +x, whichever end it really attacked.
 */
import type { Standard } from '../../../rink/rulebook.ts';

/** Shot types the simulated league uses. Imported files may carry any other label. */
export const SHOT_TYPES = ['wrist', 'snap', 'slap', 'backhand', 'deflection'] as const;
export type ShotType = (typeof SHOT_TYPES)[number];

/**
 * Result of a shot attempt.
 *   blocked — stopped by a skater before reaching the goal (counts for Corsi only)
 *   missed  — unblocked, but wide of or over the goal (Corsi + Fenwick)
 *   saved   — on goal, stopped by the goalkeeper (Corsi + Fenwick + shot on goal)
 *   goal    — (Corsi + Fenwick + shot on goal + goal)
 */
export const SHOT_RESULTS = ['blocked', 'missed', 'saved', 'goal'] as const;
export type ShotResult = (typeof SHOT_RESULTS)[number];

export interface ShotEvent {
  /** game id, unique within the dataset */
  game: number;
  period: number;
  /** seconds from the start of the game (0 … 3600 in regulation) */
  t: number;
  /** index of the shooting team in the dataset's team list */
  team: number;
  /** index of the defending team */
  opp: number;
  home: boolean;
  /** rink metres, normalised so the shooter attacks the +x goal */
  x: number;
  y: number;
  type: string;
  rebound: boolean;
  rush: boolean;
  result: ShotResult;
  /** manpower situation; the simulated league is 5v5 only */
  strength: string;
  /** SIMULATED DATA ONLY: the generator's goal probability for this attempt had it not been blocked. */
  pTrue?: number;
  /** SIMULATED DATA ONLY: hidden pre-shot cross-slot pass, a variable the public event file does not carry. */
  xpass?: boolean;
}

export interface TeamInfo { id: number; code: string; name: string }

export interface Game {
  id: number;
  /** 0-based round; every team plays at most once per round, so "after n games" is well defined */
  round: number;
  home: number;
  away: number;
  homeGoals: number;
  awayGoals: number;
  /** true if regulation ended level and the game was decided afterwards */
  overtime: boolean;
  /** winning team index, or null for an undecided tie (imported files without overtime information) */
  winner: number | null;
}

/** Counts for one team over some set of games. `f` = for, `a` = against. */
export interface Tally {
  gp: number;
  /** Corsi: all shot attempts (blocked + missed + saved + goal) */
  cf: number; ca: number;
  /** Fenwick: unblocked attempts (missed + saved + goal) */
  ff: number; fa: number;
  /** shots on goal (saved + goal) */
  sf: number; sa: number;
  gf: number; ga: number;
}
export const emptyTally = (): Tally => ({ gp: 0, cf: 0, ca: 0, ff: 0, fa: 0, sf: 0, sa: 0, gf: 0, ga: 0 });
export function addTally(a: Tally, b: Tally): Tally {
  return { gp: a.gp + b.gp, cf: a.cf + b.cf, ca: a.ca + b.ca, ff: a.ff + b.ff, fa: a.fa + b.fa, sf: a.sf + b.sf, sa: a.sa + b.sa, gf: a.gf + b.gf, ga: a.ga + b.ga };
}
/** Record one attempt in a tally, from the shooter's (`side = 'f'`) or the defender's (`'a'`) point of view. */
export function countShot(t: Tally, result: ShotResult, side: 'f' | 'a'): void {
  if (side === 'f') {
    t.cf++;
    if (result !== 'blocked') { t.ff++; if (result !== 'missed') { t.sf++; if (result === 'goal') t.gf++; } }
  } else {
    t.ca++;
    if (result !== 'blocked') { t.fa++; if (result !== 'missed') { t.sa++; if (result === 'goal') t.ga++; } }
  }
}

export interface Dataset {
  kind: 'simulated' | 'imported';
  label: string;
  standard: Standard;
  teams: TeamInfo[];
  games: Game[];
  events: ShotEvent[];
}
