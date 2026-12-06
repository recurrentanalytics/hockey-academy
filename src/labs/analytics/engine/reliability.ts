/**
 * The inference experiment: how fast does an observed statistic become a statement about talent?
 *
 * Tools:
 *   pearson / spearman           correlation across teams
 *   firstVsRestCurve             r between a metric in a team's first n games and in its remaining games
 *   oddEvenCurve                 split-half r within the first n games (odd vs even games)
 *   truthCurve                   r between the metric after n games and the team's TRUE talent (simulation only)
 *   replicate                    the same curves averaged over many independently simulated leagues
 *   wilsonInterval, bootstrapProportionInterval   intervals for a proportion
 *   shrinkProportions            regression to the mean: empirical-Bayes shrinkage of observed proportions
 *   theoreticalReliability       the classical result r = σ²_talent / (σ²_talent + σ²_noise / n)
 *
 * What these numbers mean: in a simulated league they are consequences of the ASSUMED talent spreads and
 * noise, nothing more. Whether shot-attempt share "stabilises" before goal share in a real league is an
 * empirical question that needs real seasons — and there the truth column does not exist.
 */
import { metricCounts, metricValue, type MetricKey } from './metrics.ts';
import type { Rng } from './rng.ts';
import { addTally, emptyTally, type Tally } from './types.ts';

/* ---------- correlation ---------- */

/** Pearson product-moment correlation. NaN if fewer than 3 finite pairs or if either variable is constant. */
export function pearson(x: readonly number[], y: readonly number[]): number {
  let n = 0, sx = 0, sy = 0;
  for (let i = 0; i < x.length; i++) if (Number.isFinite(x[i]) && Number.isFinite(y[i])) { n++; sx += x[i]; sy += y[i]; }
  if (n < 3) return NaN;
  const mx = sx / n, my = sy / n;
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < x.length; i++) if (Number.isFinite(x[i]) && Number.isFinite(y[i])) {
    sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2;
  }
  if (sxx <= 1e-300 || syy <= 1e-300) return NaN;
  return sxy / Math.sqrt(sxx * syy);
}

/** Mid-ranks (ties share the average rank). */
export function ranks(v: readonly number[]): number[] {
  const order = v.map((x, i) => [x, i] as const).sort((a, b) => a[0] - b[0]);
  const out = new Array<number>(v.length);
  for (let i = 0; i < order.length;) {
    let j = i;
    while (j + 1 < order.length && order[j + 1][0] === order[i][0]) j++;
    const r = (i + j) / 2 + 1;
    for (let k = i; k <= j; k++) out[order[k][1]] = r;
    i = j + 1;
  }
  return out;
}
export function spearman(x: readonly number[], y: readonly number[]): number { return pearson(ranks(x), ranks(y)); }

/** Ordinary least squares y = a + b·x. */
export function linearFit(x: readonly number[], y: readonly number[]): { intercept: number; slope: number } {
  const n = x.length;
  const mx = x.reduce((s, v) => s + v, 0) / n, my = y.reduce((s, v) => s + v, 0) / n;
  let sxy = 0, sxx = 0;
  for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; }
  const slope = sxx > 0 ? sxy / sxx : 0;
  return { intercept: my - slope * mx, slope };
}

/* ---------- sample-size curves ---------- */

export interface CurvePoint { n: number; r: number }

/** prefix[team][k] = totals of the team's first k games (k = 0 … G). */
export function prefixTallies(tallies: readonly (readonly Tally[])[]): Tally[][] {
  return tallies.map((games) => {
    const out: Tally[] = [emptyTally()];
    for (const g of games) out.push(addTally(out[out.length - 1], g));
    return out;
  });
}
function minus(a: Tally, b: Tally): Tally {
  return { gp: a.gp - b.gp, cf: a.cf - b.cf, ca: a.ca - b.ca, ff: a.ff - b.ff, fa: a.fa - b.fa, sf: a.sf - b.sf, sa: a.sa - b.sa, gf: a.gf - b.gf, ga: a.ga - b.ga };
}

/** The metric of every team over its first n games. */
export function metricAfter(prefix: readonly (readonly Tally[])[], key: MetricKey, n: number): number[] {
  return prefix.map((p) => metricValue(key, p[Math.min(n, p.length - 1)]));
}

/** Correlation across teams between the metric in the first n games and in all remaining games. */
export function firstVsRestCurve(tallies: readonly (readonly Tally[])[], key: MetricKey, ns: readonly number[]): CurvePoint[] {
  const prefix = prefixTallies(tallies);
  return ns.map((n) => {
    const first: number[] = [], rest: number[] = [];
    for (const p of prefix) {
      const G = p.length - 1;
      if (n < 1 || n >= G) { first.push(NaN); rest.push(NaN); continue; }
      first.push(metricValue(key, p[n]));
      rest.push(metricValue(key, minus(p[G], p[n])));
    }
    return { n, r: pearson(first, rest) };
  });
}

/**
 * Split-half reliability within the first n games: the metric over the odd-numbered games against the metric
 * over the even-numbered games. Each half has n/2 games, so this is the reliability of an (n/2)-game sample.
 */
export function oddEvenCurve(tallies: readonly (readonly Tally[])[], key: MetricKey, ns: readonly number[]): CurvePoint[] {
  return ns.map((n) => {
    const odd: number[] = [], even: number[] = [];
    for (const games of tallies) {
      let a = emptyTally(), b = emptyTally();
      const m = Math.min(n, games.length);
      for (let i = 0; i < m; i++) { if (i % 2 === 0) a = addTally(a, games[i]); else b = addTally(b, games[i]); }
      odd.push(metricValue(key, a)); even.push(metricValue(key, b));
    }
    return { n, r: n < 2 ? NaN : pearson(odd, even) };
  });
}

/** Correlation across teams between the metric after n games and the true talent value. */
export function truthCurve(tallies: readonly (readonly Tally[])[], key: MetricKey, truth: readonly number[], ns: readonly number[]): CurvePoint[] {
  const prefix = prefixTallies(tallies);
  return ns.map((n) => ({ n, r: n < 1 ? NaN : pearson(metricAfter(prefix, key, n), truth) }));
}

/** A sensible set of sample sizes 1 … maxGames−1: every game early, sparser later. */
export function sampleSizes(maxGames: number): number[] {
  const out: number[] = [];
  for (let n = 1; n < maxGames; n += n < 20 ? 1 : n < 60 ? 2 : 4) out.push(n);
  if (out[out.length - 1] !== maxGames - 1 && maxGames > 1) out.push(maxGames - 1);
  return out;
}

/* ---------- replication over many leagues ---------- */

export interface ReplicateInput { tallies: readonly (readonly Tally[])[]; truth: (key: MetricKey) => readonly number[] }
export interface BandPoint { n: number; mean: number; lo: number; hi: number; count: number }
export interface ReplicatedCurves { split: BandPoint[]; truth: BandPoint[]; leagues: number }

function quantile(sorted: number[], q: number): number {
  if (!sorted.length) return NaN;
  const pos = (sorted.length - 1) * q, i = Math.floor(pos), f = pos - i;
  return i + 1 < sorted.length ? sorted[i] * (1 - f) + sorted[i + 1] * f : sorted[i];
}
function band(ns: readonly number[], runs: CurvePoint[][]): BandPoint[] {
  return ns.map((n, i) => {
    const v = runs.map((r) => r[i].r).filter(Number.isFinite).sort((a, b) => a - b);
    return { n, mean: v.length ? v.reduce((s, x) => s + x, 0) / v.length : NaN, lo: quantile(v, 0.1), hi: quantile(v, 0.9), count: v.length };
  });
}

/** Accumulates curves league by league, so a UI can add replications in small batches. */
export class Replicator {
  private splitRuns: CurvePoint[][] = [];
  private truthRuns: CurvePoint[][] = [];
  readonly key: MetricKey;
  readonly ns: readonly number[];
  constructor(key: MetricKey, ns: readonly number[]) { this.key = key; this.ns = ns; }
  add(league: ReplicateInput): void {
    this.splitRuns.push(firstVsRestCurve(league.tallies, this.key, this.ns));
    this.truthRuns.push(truthCurve(league.tallies, this.key, league.truth(this.key), this.ns));
  }
  /** Mean correlation at each n, with the 10th–90th percentile range across leagues. */
  result(): ReplicatedCurves {
    return { split: band(this.ns, this.splitRuns), truth: band(this.ns, this.truthRuns), leagues: this.splitRuns.length };
  }
}

/** Smallest n at which the curve reaches `threshold`, or null if it never does. */
export function gamesToReach(curve: readonly { n: number; r?: number; mean?: number }[], threshold: number): number | null {
  for (const p of curve) { const v = p.mean ?? p.r ?? NaN; if (Number.isFinite(v) && v >= threshold) return p.n; }
  return null;
}

/**
 * Classical test theory. If a team's per-game value = talent + independent noise, with variance σ²_T of
 * talent across teams and σ²_E of noise per game, then for the mean of n games
 *   reliability (correlation of two independent n-game samples)   ρ(n) = σ²_T / (σ²_T + σ²_E / n) = n / (n + k)
 *   correlation with the truth                                    √ρ(n)
 * with k = σ²_E / σ²_T, the number of games at which half the variance between teams is talent.
 */
export function theoreticalReliability(varTalent: number, varNoisePerGame: number, n: number): number {
  if (!(varTalent > 0)) return 0;
  return varTalent / (varTalent + varNoisePerGame / n);
}
export const halfSignalGames = (varTalent: number, varNoisePerGame: number) => (varTalent > 0 ? varNoisePerGame / varTalent : Infinity);

/* ---------- intervals for a proportion ---------- */

export interface Interval { estimate: number; lo: number; hi: number }

/** Wilson score interval for k successes in n trials (z = 1.96 for 95 %). */
export function wilsonInterval(k: number, n: number, z = 1.96): Interval {
  if (!(n > 0)) return { estimate: NaN, lo: NaN, hi: NaN };
  const p = k / n, z2 = z * z;
  const centre = (p + z2 / (2 * n)) / (1 + z2 / n);
  const half = (z * Math.sqrt((p * (1 - p)) / n + z2 / (4 * n * n))) / (1 + z2 / n);
  return { estimate: p, lo: Math.max(0, centre - half), hi: Math.min(1, centre + half) };
}

/** Percentile bootstrap interval for a proportion: resample n Bernoulli trials B times. */
export function bootstrapProportionInterval(k: number, n: number, rng: Rng, B = 1000, level = 0.95): Interval {
  if (!(n > 0)) return { estimate: NaN, lo: NaN, hi: NaN };
  const p = k / n;
  const draws = new Array<number>(B);
  // a binomial draw by normal approximation when n is large, exact summation when it is small
  for (let b = 0; b < B; b++) {
    if (n <= 400) draws[b] = rng.binomial(n, p) / n;
    else draws[b] = Math.min(1, Math.max(0, p + rng.normal(0, Math.sqrt((p * (1 - p)) / n))));
  }
  draws.sort((a, c) => a - c);
  return { estimate: p, lo: quantile(draws, (1 - level) / 2), hi: quantile(draws, 1 - (1 - level) / 2) };
}

/* ---------- regression to the mean ---------- */

export interface Shrinkage {
  /** pooled proportion Σk / Σn */
  mean: number;
  /** variance of the observed proportions across teams */
  varObserved: number;
  /** average binomial sampling variance p(1−p)/n_i */
  varNoise: number;
  /** method-of-moments estimate of the variance of true proportions: max(0, varObserved − varNoise) */
  varTrue: number;
  /** per team: weight on its own observation, B_i = varTrue / (varTrue + mean(1−mean)/n_i) */
  weight: number[];
  observed: number[];
  /** shrunk_i = mean + B_i · (observed_i − mean) */
  shrunk: number[];
}

/**
 * Empirical-Bayes shrinkage of proportions towards the league mean (method of moments).
 * With little data B is near 0 and every team is pulled to the mean; with much data B → 1.
 */
export function shrinkProportions(k: readonly number[], n: readonly number[]): Shrinkage {
  const K = k.reduce((s, v) => s + v, 0), N = n.reduce((s, v) => s + v, 0);
  const mean = N > 0 ? K / N : NaN;
  const observed = k.map((v, i) => (n[i] > 0 ? v / n[i] : mean));
  const m = observed.length;
  const avg = observed.reduce((s, v) => s + v, 0) / m;
  const varObserved = m > 1 ? observed.reduce((s, v) => s + (v - avg) ** 2, 0) / (m - 1) : 0;
  const noise = n.map((ni) => (ni > 0 ? (mean * (1 - mean)) / ni : Infinity));
  const finiteNoise = noise.filter(Number.isFinite);
  const varNoise = finiteNoise.length ? finiteNoise.reduce((s, v) => s + v, 0) / finiteNoise.length : NaN;
  const varTrue = Math.max(0, varObserved - varNoise);
  const weight = noise.map((v) => (Number.isFinite(v) ? (varTrue > 0 ? varTrue / (varTrue + v) : 0) : 0));
  return { mean, varObserved, varNoise, varTrue, weight, observed, shrunk: observed.map((o, i) => mean + weight[i] * (o - mean)) };
}

/** Shrinkage for one of the binomial-type metrics after the given tallies. null for PDO. */
export function shrinkMetric(key: MetricKey, tallies: readonly Tally[]): Shrinkage | null {
  const c = tallies.map((t) => metricCounts(key, t));
  if (c.some((x) => x === null)) return null;
  return shrinkProportions(c.map((x) => x!.k), c.map((x) => x!.n));
}

export function rmse(a: readonly number[], b: readonly number[]): number {
  let s = 0, n = 0;
  for (let i = 0; i < a.length; i++) if (Number.isFinite(a[i]) && Number.isFinite(b[i])) { s += (a[i] - b[i]) ** 2; n++; }
  return n ? Math.sqrt(s / n) : NaN;
}
