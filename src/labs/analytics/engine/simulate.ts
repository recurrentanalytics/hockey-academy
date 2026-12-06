/**
 * Season simulator — a league whose truth is known.
 *
 * EVERYTHING HERE IS A MODEL (evidence class M). No number in this file is a measurement of any real
 * league: the defaults are round, neutral assumptions that the student is expected to change.
 *
 * The generator, in the order it is applied (the UI prints the same equations from `describeGenerator`):
 *
 * 1. Talent. Each team i has five hidden talents, drawn once per season from Normal(0, sd) and then
 *    centred on the league mean. All live on a log scale, so exp(talent) is a multiplier:
 *      rateFor_i, rateAgainst_i   shot-attempt rate for / allowed
 *      quality_i                  shot-quality tendency: every shot distance is multiplied by exp(−quality_i)
 *      finishing_i                multiplies the goal probability of the team's own shots
 *      goaltending_i              divides the goal probability of the opponents' shots
 *
 * 2. Volume. In a game between i and j (60 minutes, 5v5 only — no penalties, no special teams, no
 *    score effects, no home advantage), the number of PRIMARY attempts of i is
 *      N_ij ~ Poisson( A · c · exp(rateFor_i + rateAgainst_j) ),
 *    A = league-average attempts per team per 60, c = a correction so that primary attempts plus the
 *    rebound attempts they spawn average A. Times are uniform on the 3600 seconds.
 *
 * 3. Location. A primary attempt is drawn from a three-part mixture (slot / flank / point, see
 *    SHOT_MIX), in polar coordinates around the goal the shooter attacks; distance × exp(−quality_i).
 *    With probability `rushShare` it is flagged as a rush shot, with `xpassShare` it follows a hidden
 *    cross-slot pass. The shot type is drawn from a table that depends on the distance band.
 *
 * 4. Outcome. An attempt is blocked with probability `blockShare`. If it is not blocked it scores
 *    with the TRUE goal probability
 *      p = min( 0.95, logistic(β0 + βd·distance + βa·angle + βreb·rebound + βrush·rush
 *                              + βpass·xpass + βtype[type]) · exp(finishing_i − goaltending_j) ),
 *    distance in metres to the middle of the goal line, angle in degrees off the goal's centre line.
 *    If it does not score it misses the net with probability `missShare`, otherwise it is saved.
 *    β0 is solved numerically so that the league-average p of an unblocked attempt equals `fenwickShooting`.
 *
 * 5. Rebounds. A saved shot is followed, with probability `reboundChance`, by a rebound attempt of the
 *    same team 1–3 s later from close range (flag rebound = true); a saved rebound can spawn another.
 *
 * 6. Decision. A game level after 60 minutes is decided by a fair coin ("overtime"); no shot events
 *    are recorded for it. Standings: 2 points for a win, 1 for an overtime loss, 0 for a regulation loss.
 */
import { angleOffCentre, clampToRink, distanceToGoal, getRink, type RinkGeometry } from '../../../rink/geometry.ts';
import type { Standard } from '../../../rink/rulebook.ts';
import { Rng, type Seed } from './rng.ts';
import { countShot, emptyTally, type Dataset, type Game, type ShotEvent, type ShotResult, type ShotType, type Tally, type TeamInfo } from './types.ts';
import { SHOT_TYPES } from './types.ts';

/* ---------- parameters ---------- */

export interface TruthCoefficients {
  /** change in log-odds per metre of distance */
  distance: number;
  /** change in log-odds per degree off the centre line */
  angle: number;
  rebound: number;
  rush: number;
  /** hidden cross-slot pass before the shot */
  xpass: number;
  /** log-odds offset per shot type; wrist is the reference (0) */
  type: Record<ShotType, number>;
}

export interface LeagueParams {
  standard: Standard;
  teams: number;
  gamesPerTeam: number;
  /** league-average shot attempts (Corsi) per team per 60 minutes at 5v5 */
  attemptsPer60: number;
  /** league-average goal probability of an unblocked attempt (goals ÷ Fenwick) */
  fenwickShooting: number;
  /** share of attempts blocked by skaters */
  blockShare: number;
  /** share of unblocked, non-scoring attempts that miss the net */
  missShare: number;
  /** probability that a saved shot is followed by a rebound attempt */
  reboundChance: number;
  /** share of primary attempts flagged as rush shots */
  rushShare: number;
  /** share of primary attempts preceded by the hidden cross-slot pass */
  xpassShare: number;
  /** talent spreads: standard deviations of the log multipliers */
  sdRateFor: number;
  sdRateAgainst: number;
  sdQuality: number;
  sdFinishing: number;
  sdGoaltending: number;
  truth: TruthCoefficients;
}

/** Neutral, round ASSUMPTIONS. They are not estimates of any real league. */
export const DEFAULT_PARAMS: LeagueParams = {
  standard: 'NHL',
  teams: 16,
  gamesPerTeam: 60,
  attemptsPer60: 55,
  fenwickShooting: 0.06,
  blockShare: 0.25,
  missShare: 0.25,
  reboundChance: 0.08,
  rushShare: 0.12,
  xpassShare: 0.12,
  sdRateFor: 0.06,
  sdRateAgainst: 0.06,
  sdQuality: 0.05,
  sdFinishing: 0.03,
  sdGoaltending: 0.03,
  truth: {
    distance: -0.11,
    angle: -0.018,
    rebound: 0.9,
    rush: 0.35,
    xpass: 0.8,
    type: { wrist: 0, snap: 0.15, slap: 0.1, backhand: -0.25, deflection: 0.3 },
  },
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const finite = (v: unknown, fallback: number) => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);

/** Fill in defaults and force every parameter into its legal range (even team count, probabilities in [0, 1) …). */
export function normaliseParams(p: Partial<LeagueParams> = {}): LeagueParams {
  const d = DEFAULT_PARAMS;
  const t = p.truth ?? d.truth;
  let teams = Math.round(clamp(finite(p.teams, d.teams), 4, TEAM_NAMES.length));
  if (teams % 2) teams += 1;
  const type = {} as Record<ShotType, number>;
  for (const k of SHOT_TYPES) type[k] = k === 'wrist' ? 0 : clamp(finite(t.type?.[k], d.truth.type[k]), -3, 3);
  return {
    standard: p.standard === 'IIHF' ? 'IIHF' : 'NHL',
    teams,
    gamesPerTeam: Math.round(clamp(finite(p.gamesPerTeam, d.gamesPerTeam), 2, 164)),
    attemptsPer60: clamp(finite(p.attemptsPer60, d.attemptsPer60), 5, 150),
    fenwickShooting: clamp(finite(p.fenwickShooting, d.fenwickShooting), 0.005, 0.4),
    blockShare: clamp(finite(p.blockShare, d.blockShare), 0, 0.8),
    missShare: clamp(finite(p.missShare, d.missShare), 0, 0.8),
    reboundChance: clamp(finite(p.reboundChance, d.reboundChance), 0, 0.5),
    rushShare: clamp(finite(p.rushShare, d.rushShare), 0, 1),
    xpassShare: clamp(finite(p.xpassShare, d.xpassShare), 0, 1),
    sdRateFor: clamp(finite(p.sdRateFor, d.sdRateFor), 0, 0.5),
    sdRateAgainst: clamp(finite(p.sdRateAgainst, d.sdRateAgainst), 0, 0.5),
    sdQuality: clamp(finite(p.sdQuality, d.sdQuality), 0, 0.5),
    sdFinishing: clamp(finite(p.sdFinishing, d.sdFinishing), 0, 0.5),
    sdGoaltending: clamp(finite(p.sdGoaltending, d.sdGoaltending), 0, 0.5),
    truth: {
      distance: clamp(finite(t.distance, d.truth.distance), -1, 1),
      angle: clamp(finite(t.angle, d.truth.angle), -0.2, 0.2),
      rebound: clamp(finite(t.rebound, d.truth.rebound), -3, 3),
      rush: clamp(finite(t.rush, d.truth.rush), -3, 3),
      xpass: clamp(finite(t.xpass, d.truth.xpass), -3, 3),
      type,
    },
  };
}

/** Fictional clubs named after trees — deliberately unlike any real league. */
export const TEAM_NAMES: readonly [code: string, name: string][] = [
  ['ALD', 'Alder'], ['BIR', 'Birch'], ['CED', 'Cedar'], ['ELM', 'Elm'], ['FIR', 'Fir'], ['HAZ', 'Hazel'],
  ['IVY', 'Ivy'], ['JUN', 'Juniper'], ['LAR', 'Larch'], ['MAP', 'Maple'], ['OAK', 'Oak'], ['PIN', 'Pine'],
  ['ROW', 'Rowan'], ['SPR', 'Spruce'], ['WIL', 'Willow'], ['YEW', 'Yew'], ['ASH', 'Ash'], ['BEE', 'Beech'],
  ['CHE', 'Chestnut'], ['HOL', 'Holly'], ['LIN', 'Linden'], ['POP', 'Poplar'], ['SYC', 'Sycamore'], ['TEA', 'Teak'],
];

/* ---------- shot geometry ---------- */

/**
 * Where primary attempts come from: a mixture of three components in polar coordinates around the
 * attacked goal. Distances in metres, angles in degrees. Constants of the generator (assumptions).
 */
export const SHOT_MIX = {
  slot: { weight: 0.4, medianDistance: 6, logSd: 0.35, angleSd: 22 },
  flank: { weight: 0.35, meanDistance: 11, sdDistance: 2.5, meanAngle: 38, angleSd: 12 },
  point: { weight: 0.25, meanDistance: 17.5, sdDistance: 2, angleSd: 28 },
  rebound: { minDistance: 1.2, meanExtraDistance: 1.8, angleSd: 35 },
  minDistance: 0.8,
  maxDistance: 27,
  maxAngle: 88,
} as const;

/** Shot-type probabilities by (unscaled) distance band, in the order of SHOT_TYPES. Assumptions. */
export const TYPE_TABLE = {
  close: { below: 5, p: [0.35, 0.15, 0.02, 0.25, 0.23] },
  middle: { below: 12, p: [0.45, 0.25, 0.1, 0.08, 0.12] },
  far: { below: Infinity, p: [0.33, 0.17, 0.48, 0.02, 0] },
  rebound: { p: [0.45, 0.1, 0, 0.35, 0.1] },
} as const;

/** A shot as first drawn, before the team's quality tendency moves it. */
export interface RawShot { d: number; theta: number; rebound: boolean; rush: boolean; xpass: boolean; type: ShotType }

export function drawRawShot(rng: Rng, rebound: boolean, p: Pick<LeagueParams, 'rushShare' | 'xpassShare'>): RawShot {
  const M = SHOT_MIX;
  if (rebound) {
    const d = M.rebound.minDistance + rng.exponential(1 / M.rebound.meanExtraDistance);
    const theta = rng.normal(0, M.rebound.angleSd);
    return { d, theta, rebound: true, rush: false, xpass: false, type: SHOT_TYPES[rng.weighted(TYPE_TABLE.rebound.p)] };
  }
  const k = rng.weighted([M.slot.weight, M.flank.weight, M.point.weight]);
  let d: number, theta: number;
  if (k === 0) { d = M.slot.medianDistance * Math.exp(rng.normal(0, M.slot.logSd)); theta = rng.normal(0, M.slot.angleSd); }
  else if (k === 1) { d = rng.normal(M.flank.meanDistance, M.flank.sdDistance); theta = (rng.bernoulli(0.5) ? 1 : -1) * rng.normal(M.flank.meanAngle, M.flank.angleSd); }
  else { d = rng.normal(M.point.meanDistance, M.point.sdDistance); theta = rng.normal(0, M.point.angleSd); }
  const rush = rng.bernoulli(p.rushShare);
  const xpass = rng.bernoulli(p.xpassShare);
  const band = d < TYPE_TABLE.close.below ? TYPE_TABLE.close : d < TYPE_TABLE.middle.below ? TYPE_TABLE.middle : TYPE_TABLE.far;
  return { d, theta, rebound: false, rush, xpass, type: SHOT_TYPES[rng.weighted(band.p)] };
}

export interface PlacedShot { x: number; y: number; distance: number; angle: number }

/** Apply the team's quality tendency, keep the shot on the ice, and measure it as the student would. */
export function placeShot(raw: RawShot, quality: number, g: RinkGeometry): PlacedShot {
  const M = SHOT_MIX;
  const d = clamp(raw.d * Math.exp(-quality), M.minDistance, M.maxDistance);
  const th = (clamp(raw.theta, -M.maxAngle, M.maxAngle) * Math.PI) / 180;
  const p = clampToRink(g, { x: g.goalLineX - d * Math.cos(th), y: d * Math.sin(th) }, 0.3);
  const x = Math.min(p.x, g.goalLineX - 0.3);
  return { x, y: p.y, distance: distanceToGoal(g, { x, y: p.y }, 1), angle: angleOffCentre(g, { x, y: p.y }, 1) };
}

export const logistic = (eta: number) => 1 / (1 + Math.exp(-eta));

/** Linear predictor of the true goal function WITHOUT the intercept β0. */
export function truthEta(f: { distance: number; angle: number; rebound: boolean; rush: boolean; xpass: boolean; type: ShotType }, t: TruthCoefficients): number {
  return t.distance * f.distance + t.angle * f.angle + (f.rebound ? t.rebound : 0) + (f.rush ? t.rush : 0) + (f.xpass ? t.xpass : 0) + t.type[f.type];
}

/** Ceiling on any single goal probability, so that extreme parameter choices stay probabilities. */
export const P_MAX = 0.95;

/** The TRUE goal probability of an unblocked attempt. `multiplier` = exp(finishing_shooter − goaltending_defender). */
export function trueGoalProbability(etaWithoutIntercept: number, intercept: number, multiplier = 1): number {
  return Math.min(P_MAX, logistic(intercept + etaWithoutIntercept) * multiplier);
}

/* ---------- calibration of the intercept ---------- */

export interface Calibration {
  /** β0 of the true goal function */
  intercept: number;
  /** c: primary attempts are drawn at A·c so that primary + rebound attempts average A */
  primaryRateFactor: number;
  /** expected rebound attempts spawned per primary attempt (league-average matchup) */
  reboundsPerPrimary: number;
  meanGoalProbPrimary: number;
  meanGoalProbRebound: number;
}

interface CalSample { primary: RawShot[]; rebound: RawShot[] }
const CAL_PRIMARY = 3000, CAL_REBOUND = 1000;

function calibrationSample(rng: Rng, p: LeagueParams): CalSample {
  const r = rng.fork('calibration');
  return {
    primary: Array.from({ length: CAL_PRIMARY }, () => drawRawShot(r, false, p)),
    rebound: Array.from({ length: CAL_REBOUND }, () => drawRawShot(r, true, p)),
  };
}

function etas(raws: RawShot[], quality: number, g: RinkGeometry, t: TruthCoefficients): Float64Array {
  const out = new Float64Array(raws.length);
  for (let i = 0; i < raws.length; i++) {
    const raw = raws[i], pl = placeShot(raw, quality, g);
    out[i] = truthEta({ distance: pl.distance, angle: pl.angle, rebound: raw.rebound, rush: raw.rush, xpass: raw.xpass, type: raw.type }, t);
  }
  return out;
}

function meanProb(eta: Float64Array, intercept: number, multiplier: number): number {
  let s = 0;
  for (let i = 0; i < eta.length; i++) s += trueGoalProbability(eta[i], intercept, multiplier);
  return s / eta.length;
}

/** Expected composition of one team's attempts against one opponent, per PRIMARY attempt. */
function chain(pPrimary: number, pRebound: number, p: LeagueParams) {
  const keep = (1 - p.blockShare) * (1 - p.missShare);
  const s1 = keep * (1 - pPrimary), s2 = keep * (1 - pRebound); // P(saved) for a primary / a rebound attempt
  const c = (p.reboundChance * s1) / (1 - p.reboundChance * s2); // expected rebound attempts per primary attempt
  return { s1, s2, c };
}

/** Solve β0 by bisection so that the league-average goal probability of an unblocked attempt hits the target. */
export function calibrate(p: LeagueParams, rng: Rng): Calibration {
  const g = getRink(p.standard);
  const sample = calibrationSample(rng, p);
  const eP = etas(sample.primary, 0, g, p.truth), eR = etas(sample.rebound, 0, g, p.truth);
  const at = (b0: number) => {
    const pP = meanProb(eP, b0, 1), pR = meanProb(eR, b0, 1);
    const { c } = chain(pP, pR, p);
    return { pP, pR, c, mean: (pP + c * pR) / (1 + c) };
  };
  let lo = -14, hi = 8;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (at(mid).mean < p.fenwickShooting) lo = mid; else hi = mid;
  }
  const intercept = (lo + hi) / 2;
  const r = at(intercept);
  return { intercept, primaryRateFactor: 1 / (1 + r.c), reboundsPerPrimary: r.c, meanGoalProbPrimary: r.pP, meanGoalProbRebound: r.pR };
}

/* ---------- talents and their true consequences ---------- */

/** Hidden talents of one team, all on a log scale (0 = league average). */
export interface TeamTalent { rateFor: number; rateAgainst: number; quality: number; finishing: number; goaltending: number }

/**
 * What a team's talents imply in expectation against the average of its opponents, per 60 minutes.
 * These are the "true talent" values the observed statistics are estimates of.
 */
export interface TeamTruth {
  cf60: number; ca60: number; ff60: number; fa60: number; sf60: number; sa60: number; gf60: number; ga60: number;
  cfPct: number; ffPct: number; sfPct: number; gfPct: number; shPct: number; svPct: number; pdo: number;
}

export function drawTalents(p: LeagueParams, rng: Rng): TeamTalent[] {
  const r = rng.fork('talent');
  const col = (sd: number) => {
    const v = Array.from({ length: p.teams }, () => r.normal(0, sd));
    const m = v.reduce((s, x) => s + x, 0) / v.length;
    return v.map((x) => x - m);
  };
  const rf = col(p.sdRateFor), ra = col(p.sdRateAgainst), q = col(p.sdQuality), f = col(p.sdFinishing), gk = col(p.sdGoaltending);
  return rf.map((_, i) => ({ rateFor: rf[i], rateAgainst: ra[i], quality: q[i], finishing: f[i], goaltending: gk[i] }));
}

/** Expected per-60 counts of every team against every opponent, averaged over opponents. */
export function expectedTruth(p: LeagueParams, talents: TeamTalent[], cal: Calibration, rng: Rng): TeamTruth[] {
  const g = getRink(p.standard);
  const sample = calibrationSample(rng, p);
  const n = talents.length;
  const eP = talents.map((t) => etas(sample.primary, t.quality, g, p.truth));
  const eR = talents.map((t) => etas(sample.rebound, t.quality, g, p.truth));
  // exp[i][j] = expected counts of i shooting against j in one game
  const forCounts = talents.map(() => ({ c: 0, f: 0, s: 0, g: 0 }));
  const againstCounts = talents.map(() => ({ c: 0, f: 0, s: 0, g: 0 }));
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    if (i === j) continue;
    const mult = Math.exp(talents[i].finishing - talents[j].goaltending);
    const pP = meanProb(eP[i], cal.intercept, mult), pR = meanProb(eR[i], cal.intercept, mult);
    const { s1, s2, c } = chain(pP, pR, p);
    const lambda = p.attemptsPer60 * cal.primaryRateFactor * Math.exp(talents[i].rateFor + talents[j].rateAgainst);
    const attempts = lambda * (1 + c);
    const unblocked = attempts * (1 - p.blockShare);
    const goals = lambda * (1 - p.blockShare) * (pP + c * pR);
    const onGoal = goals + lambda * (s1 + c * s2);
    const w = 1 / (n - 1);
    forCounts[i].c += attempts * w; forCounts[i].f += unblocked * w; forCounts[i].s += onGoal * w; forCounts[i].g += goals * w;
    againstCounts[j].c += attempts * w; againstCounts[j].f += unblocked * w; againstCounts[j].s += onGoal * w; againstCounts[j].g += goals * w;
  }
  return talents.map((_, i) => {
    const F = forCounts[i], A = againstCounts[i];
    const shPct = F.g / F.s, svPct = 1 - A.g / A.s;
    return {
      cf60: F.c, ca60: A.c, ff60: F.f, fa60: A.f, sf60: F.s, sa60: A.s, gf60: F.g, ga60: A.g,
      cfPct: F.c / (F.c + A.c), ffPct: F.f / (F.f + A.f), sfPct: F.s / (F.s + A.s), gfPct: F.g / (F.g + A.g),
      shPct, svPct, pdo: 100 * (shPct + svPct),
    };
  });
}

/* ---------- schedule ---------- */

/** Round-robin by the circle method, repeated; every team plays exactly once per round. */
export function schedule(teams: number, gamesPerTeam: number): { round: number; home: number; away: number }[] {
  const out: { round: number; home: number; away: number }[] = [];
  const cycleLength = teams - 1;
  for (let round = 0; round < gamesPerTeam; round++) {
    const r = round % cycleLength, cycle = Math.floor(round / cycleLength);
    // positions 0 … teams−1 around the circle; team (teams−1) stays fixed, the others rotate
    const at = (pos: number) => (pos === teams - 1 ? teams - 1 : (pos + r) % cycleLength);
    for (let k = 0; k < teams / 2; k++) {
      const a = at(k), b = at(teams - 1 - k);
      const flip = (r + k + cycle) % 2 === 1;
      out.push(flip ? { round, home: b, away: a } : { round, home: a, away: b });
    }
  }
  return out;
}

/* ---------- the season ---------- */

export interface Season extends Dataset {
  kind: 'simulated';
  seed: Seed;
  params: LeagueParams;
  talents: TeamTalent[];
  truth: TeamTruth[];
  calibration: Calibration;
  /** tallies[team][k] = that team's counts in its k-th game (k = round) */
  tallies: Tally[][];
}

export interface SimulateOptions {
  /** false: skip the play-by-play and keep only per-game tallies (used to replicate many seasons quickly) */
  events?: boolean;
}

export function simulateSeason(input: Partial<LeagueParams>, seed: Seed, opt: SimulateOptions = {}): Season {
  const p = normaliseParams(input);
  const keep = opt.events !== false;
  const g = getRink(p.standard);
  const rng = new Rng(seed, 'hockey-academy-league');
  const cal = calibrate(p, rng);
  const talents = drawTalents(p, rng);
  const truth = expectedTruth(p, talents, cal, rng);
  const teams: TeamInfo[] = Array.from({ length: p.teams }, (_, id) => ({ id, code: TEAM_NAMES[id][0], name: TEAM_NAMES[id][1] }));
  const tallies: Tally[][] = teams.map(() => []);
  const games: Game[] = [];
  const events: ShotEvent[] = [];

  const fixtures = schedule(p.teams, p.gamesPerTeam);
  fixtures.forEach((fx, index) => {
    const id = index + 1;
    const r = rng.fork('game', fx.round, fx.home, fx.away);
    const th = { ...emptyTally(), gp: 1 }, ta = { ...emptyTally(), gp: 1 };
    const gameEvents: ShotEvent[] = [];

    const attack = (team: number, opp: number, home: boolean, mine: Tally, theirs: Tally) => {
      const tt = talents[team], to = talents[opp];
      const mult = Math.exp(tt.finishing - to.goaltending);
      const nPrimary = r.poisson(p.attemptsPer60 * cal.primaryRateFactor * Math.exp(tt.rateFor + to.rateAgainst));
      for (let k = 0; k < nPrimary; k++) {
        let t = r.uniform(0, 3600);
        let rebound = false;
        for (;;) {
          const raw = drawRawShot(r, rebound, p);
          const pl = placeShot(raw, tt.quality, g);
          const pTrue = trueGoalProbability(truthEta({ distance: pl.distance, angle: pl.angle, rebound: raw.rebound, rush: raw.rush, xpass: raw.xpass, type: raw.type }, p.truth), cal.intercept, mult);
          let result: ShotResult;
          if (r.bernoulli(p.blockShare)) result = 'blocked';
          else if (r.bernoulli(pTrue)) result = 'goal';
          else if (r.bernoulli(p.missShare)) result = 'missed';
          else result = 'saved';
          countShot(mine, result, 'f');
          countShot(theirs, result, 'a');
          if (keep) {
            const tt10 = Math.min(3599.9, Math.round(t * 10) / 10);
            gameEvents.push({
              game: id, period: Math.min(3, Math.floor(tt10 / 1200) + 1), t: tt10, team, opp, home,
              x: Math.round(pl.x * 100) / 100, y: Math.round(pl.y * 100) / 100,
              type: raw.type, rebound: raw.rebound, rush: raw.rush, result, strength: '5v5',
              pTrue, xpass: raw.xpass,
            });
          }
          if (result === 'saved' && r.bernoulli(p.reboundChance)) { rebound = true; t = Math.min(3599.9, t + r.uniform(1, 3)); continue; }
          break;
        }
      }
    };
    attack(fx.home, fx.away, true, th, ta);
    attack(fx.away, fx.home, false, ta, th);

    const overtime = th.gf === ta.gf;
    const winner = overtime ? (r.bernoulli(0.5) ? fx.home : fx.away) : th.gf > ta.gf ? fx.home : fx.away;
    games.push({ id, round: fx.round, home: fx.home, away: fx.away, homeGoals: th.gf, awayGoals: ta.gf, overtime, winner });
    tallies[fx.home].push(th);
    tallies[fx.away].push(ta);
    if (keep) { gameEvents.sort((a, b) => a.t - b.t); for (const e of gameEvents) events.push(e); }
  });

  return {
    kind: 'simulated', label: `Simulated league · seed ${seed}`, standard: p.standard,
    seed, params: p, teams, games, events, talents, truth, calibration: cal, tallies,
  };
}

/* ---------- the generator, in words and symbols (printed by the UI) ---------- */

export interface EquationLine { title: string; formula: string; note: string }

export function describeGenerator(p: LeagueParams, cal?: Calibration): EquationLine[] {
  const t = p.truth;
  const sgn = (v: number) => (v < 0 ? `− ${Math.abs(v)}` : `+ ${v}`);
  const types = SHOT_TYPES.filter((k) => k !== 'wrist').map((k) => `${k} ${t.type[k] >= 0 ? '+' : '−'}${Math.abs(t.type[k])}`).join(', ');
  return [
    {
      title: 'Talent',
      formula: `talent_i ~ Normal(0, sd), centred on the league mean\nsd: rateFor ${p.sdRateFor} · rateAgainst ${p.sdRateAgainst} · quality ${p.sdQuality} · finishing ${p.sdFinishing} · goaltending ${p.sdGoaltending}`,
      note: 'Five hidden talents per team, on a log scale: exp(talent) is a multiplier, so sd 0.06 means a typical team is about 6 % above or below average.',
    },
    {
      title: 'Volume',
      formula: `primary attempts of i against j ~ Poisson( ${p.attemptsPer60} · c · exp(rateFor_i + rateAgainst_j) )${cal ? `\nc = ${cal.primaryRateFactor.toFixed(4)}` : ''}`,
      note: 'Per 60 minutes at 5v5. c shrinks the primary rate so that primary plus rebound attempts average the chosen league rate. Shot times are uniform over the game: no score effects, no fatigue, no home advantage.',
    },
    {
      title: 'Location',
      formula: `slot ${SHOT_MIX.slot.weight}: distance LogNormal(median ${SHOT_MIX.slot.medianDistance} m, σ ${SHOT_MIX.slot.logSd}), angle Normal(0°, ${SHOT_MIX.slot.angleSd}°)\nflank ${SHOT_MIX.flank.weight}: distance Normal(${SHOT_MIX.flank.meanDistance}, ${SHOT_MIX.flank.sdDistance}) m, angle ±Normal(${SHOT_MIX.flank.meanAngle}°, ${SHOT_MIX.flank.angleSd}°)\npoint ${SHOT_MIX.point.weight}: distance Normal(${SHOT_MIX.point.meanDistance}, ${SHOT_MIX.point.sdDistance}) m, angle Normal(0°, ${SHOT_MIX.point.angleSd}°)\ndistance_i = distance · exp(−quality_i)`,
      note: `Polar coordinates around the attacked goal. ${Math.round(p.rushShare * 100)} % of primary attempts are flagged rush; ${Math.round(p.xpassShare * 100)} % follow a hidden cross-slot pass. The shot type is drawn from a table by distance band.`,
    },
    {
      title: 'True goal probability',
      formula: `η = β0 ${sgn(t.distance)}·distance[m] ${sgn(t.angle)}·angle[°] ${sgn(t.rebound)}·rebound ${sgn(t.rush)}·rush ${sgn(t.xpass)}·pass + type\np = min( ${P_MAX}, 1/(1+e^−η) · exp(finishing_i − goaltending_j) )${cal ? `\nβ0 = ${cal.intercept.toFixed(4)}` : ''}`,
      note: `For an unblocked attempt. Type offsets relative to a wrist shot: ${types}. β0 is solved so that the league-average p equals ${p.fenwickShooting}.`,
    },
    {
      title: 'Outcome',
      formula: `P(blocked) = ${p.blockShare}\nP(goal | unblocked) = p\nP(missed | unblocked, no goal) = ${p.missShare}; otherwise saved`,
      note: 'Blocking and missing do not depend on location, team or shooter in this league.',
    },
    {
      title: 'Rebounds',
      formula: `after a save: rebound attempt with probability ${p.reboundChance}, 1–3 s later\ndistance ${SHOT_MIX.rebound.minDistance} m + Exponential(mean ${SHOT_MIX.rebound.meanExtraDistance} m), angle Normal(0°, ${SHOT_MIX.rebound.angleSd}°)`,
      note: 'The only sequence dependence in the league. A saved rebound can spawn another rebound.',
    },
    {
      title: 'Decision and standings',
      formula: 'level after 60 min → fair coin\nwin 2 points · overtime loss 1 · regulation loss 0',
      note: 'No shot events are generated for the tie-break; goal counts are regulation only.',
    },
  ];
}
