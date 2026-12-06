/**
 * Pull-the-goalie decision model (evidence class M — a model, not a measurement).
 *
 * A team trails by `deficit` goals with `horizon` seconds left. Goals arrive as independent Poisson
 * processes whose rates depend only on the manpower situation:
 *     trailing team at 5v5      trail5   goals per 60 min        leading team at 5v5            lead5
 *     trailing team at 6v5      trail6   (goalkeeper pulled)     leading team into the empty net leadEN
 * The score difference is then a continuous-time Markov chain. With s seconds left and difference d
 * (negative while trailing) the value V(d, s) = P(level or ahead at the horn) obeys
 *     V(d, 0)   = 1 if d > 0,  tieValue if d = 0,  0 if d < 0
 *     ∂V/∂s     = a·[V(d+1, s) − V(d, s)] + b·[V(d−1, s) − V(d, s)],
 * with (a, b) = (trail6, leadEN) while the goalkeeper is out and (trail5, lead5) otherwise.
 * It is integrated numerically in steps of `dt` seconds with a third-order expansion of the matrix
 * exponential (error per step of order (rate·dt)⁴; the pull decision itself is taken once per step), and
 * checked in the tests against closed forms.
 *
 * Policies: "pull once s ≤ τ and keep the goalkeeper out while trailing" (a threshold), and the optimum
 * over all state-dependent policies by backward induction.
 *
 * What the model leaves out, on purpose: possession, zone and face-off location at the moment of the pull;
 * icing and stoppages; penalties; the time it takes to change; the OTHER team pulling its own goalkeeper
 * if it falls behind; fatigue and deployment; any difference between "by one" and "by two" in how teams play.
 * Rates are whatever the user enters. The defaults are round illustrative numbers, not estimates.
 */

export interface PullRates {
  /** trailing team's scoring rate at 5v5, goals per 60 minutes */
  trail5: number;
  /** leading team's scoring rate at 5v5 */
  lead5: number;
  /** trailing team's scoring rate with the extra attacker (6v5) */
  trail6: number;
  /** leading team's scoring rate into the empty net */
  leadEN: number;
}

export interface PullConfig {
  rates: PullRates;
  /** goals behind at the start (1 or 2; any positive integer works) */
  deficit: number;
  /** seconds remaining at the start */
  horizon: number;
  /** value of being level at the horn: 1 = "tie or lead" (default), 0 = only a lead counts, 0.5 = a tie is half a win */
  tieValue?: number;
  /** integration step in seconds (default 1) */
  dt?: number;
}

/** Illustrative defaults — ASSUMPTIONS for the student to replace. */
export const DEFAULT_PULL: PullConfig = { rates: { trail5: 2.5, lead5: 2.5, trail6: 5, leadEN: 15 }, deficit: 1, horizon: 600, tieValue: 1, dt: 1 };

/** Decides whether the goalkeeper is out when trailing by `deficit` (≥ 1) with `remaining` seconds left. */
export type PullPolicy = (deficit: number, remaining: number) => boolean;

export const neverPull: PullPolicy = () => false;
/** Pull once `tau` seconds or fewer remain (whatever the deficit) and stay pulled while trailing. */
export const thresholdPolicy = (tau: number): PullPolicy => (_d, remaining) => remaining <= tau + 1e-9;
/** A separate threshold for each deficit: taus[1] when down one, taus[2] when down two … */
export const thresholdsByDeficit = (taus: Record<number, number>): PullPolicy => (d, remaining) => remaining <= (taus[d] ?? taus[Math.max(...Object.keys(taus).map(Number))] ?? 0) + 1e-9;

/** The score range carried: from (deficit + 8) behind to 8 ahead; beyond that a further goal changes nothing. */
const EXTRA_BEHIND = 8, MAX_AHEAD = 8;

interface Grid { lo: number; size: number; steps: number; dt: number; tie: number }
function grid(c: PullConfig): Grid {
  const dt = Math.max(0.05, c.dt ?? 1);
  return { lo: -(c.deficit + EXTRA_BEHIND), size: c.deficit + EXTRA_BEHIND + MAX_AHEAD + 1, steps: Math.max(0, Math.round(c.horizon / dt)), dt, tie: c.tieValue ?? 1 };
}
function terminal(g: Grid): Float64Array {
  const v = new Float64Array(g.size);
  for (let i = 0; i < g.size; i++) { const d = g.lo + i; v[i] = d > 0 ? 1 : d === 0 ? g.tie : 0; }
  return v;
}
/**
 * One step v ← exp(Q·dt)·v, expanded to third order: v + dt·Qv + dt²/2·Q²v + dt³/6·Q³v, where
 * (Qv)[i] = up[i]·(v[i+1] − v[i]) + down[i]·(v[i−1] − v[i]) and each state i has its own rates for this step.
 * At the edges of the (truncated) score range a goal that would leave the range changes nothing.
 */
function expStep(v: Float64Array, out: Float64Array, up: Float64Array, down: Float64Array, dt: number, w: Float64Array[]): void {
  const n = v.length;
  const apply = (src: Float64Array, dst: Float64Array) => {
    for (let k = 0; k < n; k++) {
      const hi = k + 1 < n ? src[k + 1] : src[k], lo = k >= 1 ? src[k - 1] : src[k];
      dst[k] = up[k] * (hi - src[k]) + down[k] * (lo - src[k]);
    }
  };
  apply(v, w[0]); apply(w[0], w[1]); apply(w[1], w[2]);
  const c2 = (dt * dt) / 2, c3 = (dt * dt * dt) / 6;
  for (let k = 0; k < n; k++) out[k] = v[k] + dt * w[0][k] + c2 * w[1][k] + c3 * w[2][k];
}
const workspace = (n: number) => [new Float64Array(n), new Float64Array(n), new Float64Array(n)];

/**
 * P(level or ahead at the horn) — more generally the expected terminal value — for a team that starts
 * `deficit` behind with `horizon` seconds left and follows `policy`.
 */
export function pullValue(c: PullConfig, policy: PullPolicy): number {
  const g = grid(c);
  const r = c.rates;
  const a5 = r.trail5 / 3600, b5 = r.lead5 / 3600, a6 = r.trail6 / 3600, bE = r.leadEN / 3600;
  let v: Float64Array = terminal(g), next: Float64Array = new Float64Array(g.size);
  const up = new Float64Array(g.size), down = new Float64Array(g.size), w = workspace(g.size);
  for (let step = 1; step <= g.steps; step++) {
    const remaining = step * g.dt; // seconds left at the START of this interval
    for (let i = 0; i < g.size; i++) {
      const d = g.lo + i;
      const out = d < 0 && policy(-d, remaining);
      up[i] = out ? a6 : a5; down[i] = out ? bE : b5;
    }
    expStep(v, next, up, down, g.dt, w);
    [v, next] = [next, v];
  }
  return v[-c.deficit - g.lo];
}

export interface PullCurvePoint { tau: number; value: number }

/** The value of every threshold policy τ = 0, step, 2·step … horizon (τ = 0 means the goalkeeper stays in). */
export function pullCurve(c: PullConfig, step = 5): PullCurvePoint[] {
  const out: PullCurvePoint[] = [];
  for (let tau = 0; tau <= c.horizon + 1e-9; tau += step) out.push({ tau, value: pullValue(c, tau === 0 ? neverPull : thresholdPolicy(tau)) });
  return out;
}

export interface BestThreshold { tau: number; value: number; never: number; gain: number }

/** The best single threshold, searched on a coarse grid and refined to the integration step. */
export function bestThreshold(c: PullConfig, coarse = 10): BestThreshold {
  const dt = Math.max(0.05, c.dt ?? 1);
  const curve = pullCurve(c, coarse);
  let best = curve[0];
  for (const p of curve) if (p.value > best.value + 1e-12) best = p;
  const lo = Math.max(0, best.tau - coarse), hi = Math.min(c.horizon, best.tau + coarse);
  for (let tau = lo; tau <= hi + 1e-9; tau += dt) {
    const value = pullValue(c, tau === 0 ? neverPull : thresholdPolicy(tau));
    if (value > best.value + 1e-12) best = { tau, value };
  }
  const never = curve[0].value;
  return { tau: best.tau, value: best.value, never, gain: best.value - never };
}

export interface OptimalPolicy {
  /** value of the best state-dependent policy from the starting state */
  value: number;
  /** for each deficit 1 … (starting deficit + 3): the largest time remaining at which pulling is optimal (0 = never) */
  pullAt: Record<number, number>;
  /** true if, for every deficit, pulling is optimal on one unbroken interval ending at the horn */
  contiguous: boolean;
}

/**
 * Backward induction over all policies. With s seconds left and trailing by k, pulling is better exactly when
 * it raises the instantaneous drift of the value:
 *     trail6·ΔV↑ + leadEN·ΔV↓  >  trail5·ΔV↑ + lead5·ΔV↓ ,   ΔV↑ = V(d+1) − V(d),  ΔV↓ = V(d−1) − V(d)
 * (the Hamilton–Jacobi–Bellman condition of this control problem).
 */
export function optimalPolicy(c: PullConfig): OptimalPolicy {
  const g = grid(c);
  const r = c.rates;
  const a5 = r.trail5 / 3600, b5 = r.lead5 / 3600, a6 = r.trail6 / 3600, bE = r.leadEN / 3600;
  let v: Float64Array = terminal(g), next: Float64Array = new Float64Array(g.size);
  const up = new Float64Array(g.size), down = new Float64Array(g.size), w = workspace(g.size);
  const pullAt: Record<number, number> = {};
  const lastPulled: Record<number, boolean> = {};
  let contiguous = true;
  const deepest = c.deficit + 3; // report thresholds a few goals beyond the starting deficit as well
  for (let d = 1; d <= deepest; d++) { pullAt[d] = 0; lastPulled[d] = true; }
  for (let step = 1; step <= g.steps; step++) {
    const remaining = step * g.dt;
    for (let i = 0; i < g.size; i++) {
      const d = g.lo + i;
      let pull = false;
      if (d < 0) {
        const dUp = (i + 1 < g.size ? v[i + 1] : v[i]) - v[i], dDown = (i >= 1 ? v[i - 1] : v[i]) - v[i];
        pull = a6 * dUp + bE * dDown > a5 * dUp + b5 * dDown + 1e-18;
        const k = -d;
        if (k <= deepest) {
          if (pull) { if (!lastPulled[k] && k <= c.deficit) contiguous = false; pullAt[k] = remaining; }
          lastPulled[k] = pull;
        }
      }
      up[i] = pull ? a6 : a5; down[i] = pull ? bE : b5;
    }
    expStep(v, next, up, down, g.dt, w);
    [v, next] = [next, v];
  }
  return { value: v[-c.deficit - g.lo], pullAt, contiguous };
}

/* ---------- closed forms used to check the numerical solution ---------- */

/** Poisson probability mass. */
export function poissonPmf(k: number, mean: number): number {
  if (mean === 0) return k === 0 ? 1 : 0;
  let logp = -mean + k * Math.log(mean);
  for (let i = 2; i <= k; i++) logp -= Math.log(i);
  return Math.exp(logp);
}

/**
 * Never pulling: both teams score as independent Poisson processes for the whole horizon, so the final
 * difference is Skellam and P(level or ahead) = P(N_trail − N_lead ≥ deficit), a double sum of Poisson terms.
 */
export function neverPullClosedForm(c: PullConfig): number {
  const ma = (c.rates.trail5 * c.horizon) / 3600, mb = (c.rates.lead5 * c.horizon) / 3600;
  const tie = c.tieValue ?? 1;
  let total = 0;
  for (let nb = 0; nb < 60; nb++) {
    const pb = poissonPmf(nb, mb);
    if (pb < 1e-18 && nb > mb) break;
    let ahead = 1, level = poissonPmf(nb + c.deficit, ma);
    for (let k = 0; k <= nb + c.deficit; k++) ahead -= poissonPmf(k, ma);
    total += pb * (Math.max(0, ahead) + tie * level);
  }
  return total;
}

/**
 * Down one, goalkeeper out for the last τ seconds, NO scoring at 5v5 by either side, and the goalkeeper back
 * in for good after an empty-net goal against (so that going two down is final): the trailing team must win
 * a race of two exponential clocks before time runs out,
 *     P = a/(a + b) · (1 − exp(−(a + b)·τ)),   a = trail6, b = leadEN (per second).
 */
export function raceClosedForm(trail6: number, leadEN: number, tau: number): number {
  const a = trail6 / 3600, b = leadEN / 3600;
  return a + b > 0 ? (a / (a + b)) * (1 - Math.exp(-(a + b) * tau)) : 0;
}
