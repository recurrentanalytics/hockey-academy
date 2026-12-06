/**
 * Expected goals (xG): a logistic model of P(goal | unblocked attempt) built from what the event file records.
 *
 * Population: UNBLOCKED attempts (missed, saved, goal). Blocked attempts are left out because where a blocked
 * shot would have gone is not observed; this is a modelling choice and is stated in the UI.
 *
 * Features (selectable):
 *   distance   metres from the shot location to the middle of the goal line
 *   angle      degrees off the goal's centre line (0 = straight in front, 90 = on the goal line)
 *   rebound, rush   0/1 flags from the event file
 *   shot type  one 0/1 column per type except the reference type
 *   distance²  a curvature term
 *   cells      one 0/1 column per distance-band × angle-band cell (a deliberately flexible feature set, to
 *              show overfitting on small training samples)
 *   hidden pass   SIMULATION ONLY: the generator's hidden pre-shot pass, to show what a missing variable costs
 */
import { angleOffCentre, distanceToGoal, getRink } from '../../../rink/geometry.ts';
import type { Standard } from '../../../rink/rulebook.ts';
import { auc, brier, calibrationTable, fitLogistic, logLoss, predict, splitByGame, type CalibrationBin, type Design, type LogisticFit } from './logistic.ts';
import { pearson } from './reliability.ts';
import { Rng, type Seed } from './rng.ts';
import type { TruthCoefficients } from './simulate.ts';
import type { ShotEvent } from './types.ts';

export interface FeatureSpec {
  distance: boolean;
  angle: boolean;
  rebound: boolean;
  rush: boolean;
  shotType: boolean;
  distanceSq: boolean;
  cells: boolean;
  xpass: boolean;
}
export const DEFAULT_FEATURES: FeatureSpec = { distance: true, angle: true, rebound: false, rush: false, shotType: false, distanceSq: false, cells: false, xpass: false };
export const FEATURE_LABELS: Record<keyof FeatureSpec, { label: string; note: string }> = {
  distance: { label: 'Distance', note: 'metres to the middle of the goal line' },
  angle: { label: 'Angle', note: 'degrees off the centre line' },
  rebound: { label: 'Rebound', note: 'flag in the event file' },
  rush: { label: 'Rush', note: 'flag in the event file' },
  shotType: { label: 'Shot type', note: 'one column per type, relative to a reference type' },
  distanceSq: { label: 'Distance²', note: 'lets the distance effect bend' },
  cells: { label: 'Location cells', note: 'a column per distance × angle cell — flexible, easy to overfit' },
  xpass: { label: 'Hidden pass', note: 'simulation only: a variable the public file does not record' },
};

export const DISTANCE_BANDS = [3, 6, 9, 12, 15, 18] as const; // upper edges in metres; the last band is open
export const ANGLE_BANDS = [15, 30, 45] as const;             // upper edges in degrees; the last band is open

export interface ShotGeometry { distance: number; angle: number }
export function shotGeometry(e: Pick<ShotEvent, 'x' | 'y'>, standard: Standard): ShotGeometry {
  const g = getRink(standard);
  return { distance: distanceToGoal(g, e, 1), angle: angleOffCentre(g, e, 1) };
}
export function cellOf(s: ShotGeometry): string {
  let d = DISTANCE_BANDS.findIndex((edge) => s.distance < edge); if (d < 0) d = DISTANCE_BANDS.length;
  let a = ANGLE_BANDS.findIndex((edge) => s.angle < edge); if (a < 0) a = ANGLE_BANDS.length;
  return `${d}.${a}`;
}
export function cellLabel(cell: string): string {
  const [d, a] = cell.split('.').map(Number);
  const dl = d === 0 ? `<${DISTANCE_BANDS[0]} m` : d === DISTANCE_BANDS.length ? `≥${DISTANCE_BANDS[d - 1]} m` : `${DISTANCE_BANDS[d - 1]}–${DISTANCE_BANDS[d]} m`;
  const al = a === 0 ? `<${ANGLE_BANDS[0]}°` : a === ANGLE_BANDS.length ? `≥${ANGLE_BANDS[a - 1]}°` : `${ANGLE_BANDS[a - 1]}–${ANGLE_BANDS[a]}°`;
  return `cell ${dl}, ${al}`;
}

/** The categorical levels a design is built against; fixed on the training data and reused for the test data. */
export interface Levels { types: string[]; typeReference: string; cells: string[]; cellReference: string }

const byFrequency = (values: string[]): string[] => {
  const c = new Map<string, number>();
  for (const v of values) c.set(v, (c.get(v) ?? 0) + 1);
  return [...c.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([k]) => k);
};

/** Levels seen in the given events. Reference type: 'wrist' if present, otherwise the most frequent type. */
export function levelsOf(events: readonly ShotEvent[], standard: Standard): Levels {
  const unblocked = events.filter((e) => e.result !== 'blocked');
  const types = byFrequency(unblocked.map((e) => e.type));
  const typeReference = types.includes('wrist') ? 'wrist' : types[0] ?? '';
  const cells = byFrequency(unblocked.map((e) => cellOf(shotGeometry(e, standard))));
  return { types: types.filter((t) => t !== typeReference).sort(), typeReference, cells: cells.slice(1).sort(), cellReference: cells[0] ?? '' };
}

export interface XgDesign extends Design {
  /** 1 = goal */
  y: Uint8Array;
  /** index of each row in the events array it was built from */
  index: Int32Array;
}

/** The design matrix of the unblocked attempts among `events`. */
export function buildDesign(events: readonly ShotEvent[], standard: Standard, spec: FeatureSpec, levels: Levels): XgDesign {
  const names: string[] = [];
  if (spec.distance) names.push('distance (m)');
  if (spec.angle) names.push('angle (°)');
  if (spec.distanceSq) names.push('distance² (m²)');
  if (spec.rebound) names.push('rebound');
  if (spec.rush) names.push('rush');
  if (spec.xpass) names.push('hidden pass');
  const typeAt = names.length;
  if (spec.shotType) for (const t of levels.types) names.push(`type: ${t}`);
  const cellAt = names.length;
  if (spec.cells) for (const c of levels.cells) names.push(cellLabel(c));
  const p = names.length;
  const typeCol = new Map(levels.types.map((t, i) => [t, typeAt + i]));
  const cellCol = new Map(levels.cells.map((c, i) => [c, cellAt + i]));

  const rows: number[] = [];
  for (let i = 0; i < events.length; i++) if (events[i].result !== 'blocked') rows.push(i);
  const n = rows.length;
  const X = new Float64Array(n * p), y = new Uint8Array(n);
  for (let r = 0; r < n; r++) {
    const e = events[rows[r]];
    const s = shotGeometry(e, standard);
    let j = 0;
    if (spec.distance) X[r * p + j++] = s.distance;
    if (spec.angle) X[r * p + j++] = s.angle;
    if (spec.distanceSq) X[r * p + j++] = s.distance * s.distance;
    if (spec.rebound) X[r * p + j++] = e.rebound ? 1 : 0;
    if (spec.rush) X[r * p + j++] = e.rush ? 1 : 0;
    if (spec.xpass) X[r * p + j++] = e.xpass ? 1 : 0;
    if (spec.shotType) { const c = typeCol.get(e.type); if (c !== undefined) X[r * p + c] = 1; }
    if (spec.cells) { const c = cellCol.get(cellOf(s)); if (c !== undefined) X[r * p + c] = 1; }
    y[r] = e.result === 'goal' ? 1 : 0;
  }
  return { X, n, p, names, y, index: Int32Array.from(rows) };
}

/* ---------- the experiment: fit on some games, score on others ---------- */

export interface Scores { n: number; goals: number; logLoss: number; brier: number; auc: number }
export function score(p: ArrayLike<number>, y: ArrayLike<number>): Scores {
  let goals = 0;
  for (let i = 0; i < y.length; i++) goals += y[i] ? 1 : 0;
  return { n: y.length, goals, logLoss: logLoss(p, y), brier: brier(p, y), auc: auc(p, y) };
}

export interface XgOptions {
  ridge?: number;
  /** share of games held out for testing (default 0.25) */
  testFraction?: number;
  /** number of training games to use (default: all games not held out) */
  trainGames?: number;
  /** seed of the split */
  seed?: Seed;
  calibrationBins?: number;
}

export interface TruthComparison {
  /** root-mean-square and mean absolute difference between the fitted and the true probability, on the test shots */
  rmse: number;
  mae: number;
  correlation: number;
  /** scores of the TRUE probabilities on the same shots: the floor no model can beat in expectation */
  train: Scores;
  test: Scores;
}

export interface XgResult {
  spec: FeatureSpec;
  levels: Levels;
  fit: LogisticFit;
  trainGames: number[];
  testGames: number[];
  train: Scores;
  test: Scores;
  /** the no-information model: every shot gets the training goal rate */
  baselineTrain: Scores;
  baselineTest: Scores;
  calibrationTrain: CalibrationBin[];
  calibrationTest: CalibrationBin[];
  /** only when the events carry pTrue (simulated data) */
  truth: TruthComparison | null;
  /** predictions for EVERY unblocked attempt of the dataset: predicted[k] belongs to events[index[k]] */
  index: Int32Array;
  predicted: Float64Array;
  /** 1 if that attempt was in a test game, 0 if in a training game, 2 if in a game used for neither */
  role: Uint8Array;
}

export function runXg(events: readonly ShotEvent[], standard: Standard, spec: FeatureSpec, opt: XgOptions = {}): XgResult {
  const rng = new Rng(opt.seed ?? 1, 'xg-split');
  const split = splitByGame(events.map((e) => e.game), opt.testFraction ?? 0.25, rng);
  const trainGames = opt.trainGames !== undefined ? split.train.slice(0, Math.max(1, Math.round(opt.trainGames))) : split.train;
  const trainSet = new Set(trainGames), testSet = new Set(split.test);
  const trainEvents = events.filter((e) => trainSet.has(e.game));
  const levels = levelsOf(trainEvents, standard);
  const all = buildDesign(events, standard, spec, levels);
  const { n, p } = all;

  const role = new Uint8Array(n);
  let nTrain = 0, nTest = 0;
  for (let r = 0; r < n; r++) {
    const game = events[all.index[r]].game;
    role[r] = trainSet.has(game) ? 0 : testSet.has(game) ? 1 : 2;
    if (role[r] === 0) nTrain++; else if (role[r] === 1) nTest++;
  }
  if (nTrain === 0) throw new Error('No unblocked shots in the training games.');
  const take = (which: number, count: number) => {
    const X = new Float64Array(count * p), y = new Uint8Array(count), rows = new Int32Array(count);
    let k = 0;
    for (let r = 0; r < n; r++) if (role[r] === which) { X.set(all.X.subarray(r * p, (r + 1) * p), k * p); y[k] = all.y[r]; rows[k] = r; k++; }
    return { X, y, rows, n: count, p, names: all.names };
  };
  const tr = take(0, nTrain), te = take(1, nTest);
  const fit = fitLogistic(tr, tr.y, { ridge: opt.ridge ?? 0 });
  const predicted = predict(fit, all);
  const pTr = Float64Array.from(tr.rows, (r) => predicted[r]), pTe = Float64Array.from(te.rows, (r) => predicted[r]);

  let goalsTrain = 0;
  for (let i = 0; i < nTrain; i++) goalsTrain += tr.y[i];
  const rate = goalsTrain / nTrain;
  const bins = opt.calibrationBins ?? 10;

  let truth: TruthComparison | null = null;
  if (n > 0 && events[all.index[0]].pTrue !== undefined) {
    const tTr = Float64Array.from(tr.rows, (r) => events[all.index[r]].pTrue ?? NaN);
    const tTe = Float64Array.from(te.rows, (r) => events[all.index[r]].pTrue ?? NaN);
    let se = 0, ae = 0;
    for (let i = 0; i < nTest; i++) { se += (pTe[i] - tTe[i]) ** 2; ae += Math.abs(pTe[i] - tTe[i]); }
    truth = {
      rmse: nTest ? Math.sqrt(se / nTest) : NaN, mae: nTest ? ae / nTest : NaN,
      correlation: pearson(Array.from(pTe), Array.from(tTe)),
      train: score(tTr, tr.y), test: score(tTe, te.y),
    };
  }

  return {
    spec, levels, fit, trainGames, testGames: split.test,
    train: score(pTr, tr.y), test: score(pTe, te.y),
    baselineTrain: score(new Float64Array(nTrain).fill(rate), tr.y), baselineTest: score(new Float64Array(nTest).fill(rate), te.y),
    calibrationTrain: calibrationTable(pTr, tr.y, bins), calibrationTest: calibrationTable(pTe, te.y, bins),
    truth, index: all.index, predicted, role,
  };
}

/** The generator's coefficient for a fitted term, where the two are comparable; undefined otherwise. */
export function trueCoefficient(name: string, truth: TruthCoefficients, intercept: number): number | undefined {
  if (name === '(intercept)') return intercept;
  if (name === 'distance (m)') return truth.distance;
  if (name === 'angle (°)') return truth.angle;
  if (name === 'rebound') return truth.rebound;
  if (name === 'rush') return truth.rush;
  if (name === 'hidden pass') return truth.xpass;
  if (name.startsWith('type: ')) return (truth.type as Record<string, number>)[name.slice(6)];
  return undefined;
}

export interface TeamXg { team: number; ff: number; fa: number; gf: number; ga: number; xgf: number; xga: number; xgfPct: number; gfMinusXgf: number; gaMinusXga: number }

/** Sum the predictions by team: xGF = Σ p̂ over the team's unblocked attempts, xGA over its opponents'. */
export function teamXg(events: readonly ShotEvent[], index: ArrayLike<number>, predicted: ArrayLike<number>, teams: number): TeamXg[] {
  const out: TeamXg[] = Array.from({ length: teams }, (_, team) => ({ team, ff: 0, fa: 0, gf: 0, ga: 0, xgf: 0, xga: 0, xgfPct: NaN, gfMinusXgf: 0, gaMinusXga: 0 }));
  for (let k = 0; k < index.length; k++) {
    const e = events[index[k]];
    const f = out[e.team], a = out[e.opp];
    if (!f || !a) continue;
    f.ff++; a.fa++; f.xgf += predicted[k]; a.xga += predicted[k];
    if (e.result === 'goal') { f.gf++; a.ga++; }
  }
  for (const t of out) { t.xgfPct = t.xgf + t.xga > 0 ? t.xgf / (t.xgf + t.xga) : NaN; t.gfMinusXgf = t.gf - t.xgf; t.gaMinusXga = t.ga - t.xga; }
  return out;
}
