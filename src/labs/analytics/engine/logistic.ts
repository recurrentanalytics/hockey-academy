/**
 * Logistic regression without a library.
 *
 * Model:      P(y = 1 | x) = 1 / (1 + exp(−(β0 + x·β)))
 * Estimation: maximum (penalised) likelihood by Newton's method, which for this model is iteratively
 *             reweighted least squares (IRLS):
 *               μ_i = logistic(η_i),  W = diag(μ_i (1 − μ_i))
 *               β ← β + (XᵀWX + λP)⁻¹ (Xᵀ(y − μ) − λPβ)
 *             with step halving if the penalised log-likelihood would fall.
 * Ridge:      penalty (λ/2)·Σ b_j² on the STANDARDISED coefficients (each column scaled to mean 0, sd 1),
 *             never on the intercept. Coefficients are reported back on the original scale.
 * Errors:     covariance = (XᵀWX)⁻¹ for λ = 0 (the inverse observed information); for λ > 0 the sandwich
 *             H⁻¹(XᵀWX)H⁻¹ with H = XᵀWX + λP. With ridge the estimates are deliberately biased, so these
 *             standard errors describe their variability, not their distance from the truth.
 *
 * Also here: log loss, Brier score, AUC, calibration table, and a train/test split BY GAME (shots of one game
 * are not independent, so a game must never sit on both sides).
 */
import type { Rng } from './rng.ts';

export interface Design {
  /** row-major n × p matrix of features, WITHOUT the intercept column */
  X: Float64Array;
  n: number;
  p: number;
  names: string[];
}

export interface FitOptions { ridge?: number; maxIter?: number; tol?: number }

export interface LogisticFit {
  /** '(intercept)' followed by the feature names */
  names: string[];
  coef: number[];
  /** standard errors; NaN for a column that is constant in the training data (its coefficient is fixed at 0) */
  se: number[];
  z: number[];
  /** covariance matrix of coef on the original scale */
  cov: number[][];
  converged: boolean;
  iterations: number;
  /** unpenalised log-likelihood at the estimate */
  logLik: number;
  n: number;
  ridge: number;
  /** names of columns dropped because they do not vary */
  aliased: string[];
  /** true if the information matrix was singular and had to be stabilised (perfectly collinear features) */
  stabilised: boolean;
}

export const sigmoid = (eta: number) => (eta >= 0 ? 1 / (1 + Math.exp(-eta)) : Math.exp(eta) / (1 + Math.exp(eta)));

/** Cholesky factorisation of a symmetric positive-definite matrix (in place, lower triangle). false if not PD. */
function cholesky(a: Float64Array, m: number): boolean {
  for (let j = 0; j < m; j++) {
    let d = a[j * m + j];
    for (let k = 0; k < j; k++) d -= a[j * m + k] ** 2;
    if (!(d > 1e-12)) return false;
    d = Math.sqrt(d);
    a[j * m + j] = d;
    for (let i = j + 1; i < m; i++) {
      let s = a[i * m + j];
      for (let k = 0; k < j; k++) s -= a[i * m + k] * a[j * m + k];
      a[i * m + j] = s / d;
    }
  }
  return true;
}
function cholSolve(L: Float64Array, m: number, b: Float64Array): Float64Array {
  const y = new Float64Array(m);
  for (let i = 0; i < m; i++) { let s = b[i]; for (let k = 0; k < i; k++) s -= L[i * m + k] * y[k]; y[i] = s / L[i * m + i]; }
  const x = new Float64Array(m);
  for (let i = m - 1; i >= 0; i--) { let s = y[i]; for (let k = i + 1; k < m; k++) s -= L[k * m + i] * x[k]; x[i] = s / L[i * m + i]; }
  return x;
}
function cholInverse(L: Float64Array, m: number): Float64Array {
  const inv = new Float64Array(m * m);
  const e = new Float64Array(m);
  for (let j = 0; j < m; j++) {
    e.fill(0); e[j] = 1;
    const col = cholSolve(L, m, e);
    for (let i = 0; i < m; i++) inv[i * m + j] = col[i];
  }
  return inv;
}

export function fitLogistic(design: Design, y: ArrayLike<number>, options: FitOptions = {}): LogisticFit {
  const { X, n, p } = design;
  const ridge = Math.max(0, options.ridge ?? 0), maxIter = options.maxIter ?? 50, tol = options.tol ?? 1e-8;
  if (y.length !== n) throw new Error(`fitLogistic: ${n} rows but ${y.length} outcomes`);
  if (n === 0) throw new Error('fitLogistic: no data');

  // standardise columns; constant columns are dropped (aliased with the intercept)
  const mean = new Float64Array(p), sd = new Float64Array(p);
  for (let i = 0; i < n; i++) for (let j = 0; j < p; j++) mean[j] += X[i * p + j];
  for (let j = 0; j < p; j++) mean[j] /= n;
  for (let i = 0; i < n; i++) for (let j = 0; j < p; j++) sd[j] += (X[i * p + j] - mean[j]) ** 2;
  for (let j = 0; j < p; j++) sd[j] = Math.sqrt(sd[j] / n);
  const active: number[] = [];
  const aliased: string[] = [];
  for (let j = 0; j < p; j++) { if (sd[j] > 1e-12) active.push(j); else aliased.push(design.names[j]); }
  const m = active.length + 1; // + intercept
  const Z = new Float64Array(n * m);
  for (let i = 0; i < n; i++) {
    Z[i * m] = 1;
    for (let a = 0; a < active.length; a++) { const j = active[a]; Z[i * m + a + 1] = (X[i * p + j] - mean[j]) / sd[j]; }
  }

  let ybar = 0;
  for (let i = 0; i < n; i++) ybar += y[i];
  ybar /= n;
  const b = new Float64Array(m);
  b[0] = Math.log(Math.min(1 - 1e-6, Math.max(1e-6, ybar)) / (1 - Math.min(1 - 1e-6, Math.max(1e-6, ybar))));

  const mu = new Float64Array(n);
  const objective = (beta: Float64Array): number => {
    let ll = 0;
    for (let i = 0; i < n; i++) {
      let eta = 0;
      for (let k = 0; k < m; k++) eta += Z[i * m + k] * beta[k];
      // log-likelihood in a numerically stable form: y·η − log(1 + e^η)
      ll += y[i] * eta - (eta > 0 ? eta + Math.log1p(Math.exp(-eta)) : Math.log1p(Math.exp(eta)));
    }
    let pen = 0;
    for (let k = 1; k < m; k++) pen += beta[k] ** 2;
    return ll - 0.5 * ridge * pen;
  };

  let stabilised = false;
  let converged = false;
  let iterations = 0;
  let current = objective(b);
  const H = new Float64Array(m * m), grad = new Float64Array(m);
  const information = (beta: Float64Array, withRidge: boolean): void => {
    H.fill(0); grad.fill(0);
    for (let i = 0; i < n; i++) {
      let eta = 0;
      for (let k = 0; k < m; k++) eta += Z[i * m + k] * beta[k];
      const q = sigmoid(eta);
      mu[i] = q;
      const w = q * (1 - q), r = y[i] - q;
      for (let k = 0; k < m; k++) {
        const zk = Z[i * m + k];
        if (zk === 0) continue;
        grad[k] += zk * r;
        const wz = w * zk;
        for (let l = 0; l <= k; l++) H[k * m + l] += wz * Z[i * m + l];
      }
    }
    for (let k = 0; k < m; k++) for (let l = 0; l < k; l++) H[l * m + k] = H[k * m + l];
    if (withRidge) for (let k = 1; k < m; k++) { H[k * m + k] += ridge; grad[k] -= ridge * beta[k]; }
  };
  const factor = (): Float64Array => {
    let jitter = 0;
    for (;;) {
      const L = H.slice();
      if (jitter > 0) for (let k = 0; k < m; k++) L[k * m + k] += jitter;
      if (cholesky(L, m)) return L;
      stabilised = true;
      jitter = jitter === 0 ? 1e-8 * n : jitter * 10;
      if (jitter > 1e6 * n) throw new Error('fitLogistic: information matrix is not positive definite');
    }
  };

  for (let it = 0; it < maxIter; it++) {
    iterations = it + 1;
    information(b, true);
    const step = cholSolve(factor(), m, grad);
    let scale = 1, next = b, value = -Infinity;
    for (let h = 0; h < 30; h++) {
      const trial = new Float64Array(m);
      for (let k = 0; k < m; k++) trial[k] = b[k] + scale * step[k];
      value = objective(trial);
      if (Number.isFinite(value) && value >= current - 1e-10) { next = trial; break; }
      scale /= 2;
    }
    let delta = 0;
    for (let k = 0; k < m; k++) delta = Math.max(delta, Math.abs(next[k] - b[k]));
    b.set(next);
    const gain = value - current;
    current = Math.max(current, value);
    if (delta < tol || Math.abs(gain) < tol * (Math.abs(current) + 1) * 1e-2) { converged = true; break; }
  }

  // covariance on the standardised scale
  information(b, false);
  const fisher = H.slice();
  for (let k = 1; k < m; k++) H[k * m + k] += ridge;
  const Hinv = cholInverse(factor(), m);
  let covZ = Hinv;
  if (ridge > 0) {
    const tmp = new Float64Array(m * m);
    covZ = new Float64Array(m * m);
    for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) { let s = 0; for (let k = 0; k < m; k++) s += Hinv[i * m + k] * fisher[k * m + j]; tmp[i * m + j] = s; }
    for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) { let s = 0; for (let k = 0; k < m; k++) s += tmp[i * m + k] * Hinv[k * m + j]; covZ[i * m + j] = s; }
  }

  // back to the original scale: β_j = b_j / sd_j, β_0 = b_0 − Σ b_j mean_j / sd_j   (β = A b)
  const P = p + 1;
  const A = new Float64Array(P * m);
  A[0] = 1;
  for (let a = 0; a < active.length; a++) { const j = active[a]; A[0 * m + a + 1] = -mean[j] / sd[j]; A[(j + 1) * m + a + 1] = 1 / sd[j]; }
  const coef = new Array<number>(P).fill(0);
  for (let i = 0; i < P; i++) { let s = 0; for (let k = 0; k < m; k++) s += A[i * m + k] * b[k]; coef[i] = s; }
  const AC = new Float64Array(P * m);
  for (let i = 0; i < P; i++) for (let j = 0; j < m; j++) { let s = 0; for (let k = 0; k < m; k++) s += A[i * m + k] * covZ[k * m + j]; AC[i * m + j] = s; }
  const cov: number[][] = Array.from({ length: P }, () => new Array<number>(P).fill(0));
  for (let i = 0; i < P; i++) for (let j = 0; j < P; j++) { let s = 0; for (let k = 0; k < m; k++) s += AC[i * m + k] * A[j * m + k]; cov[i][j] = s; }
  const isActive = new Set(active);
  const se = coef.map((_, i) => (i === 0 || isActive.has(i - 1) ? Math.sqrt(Math.max(0, cov[i][i])) : NaN));
  const z = coef.map((c, i) => c / se[i]);

  let logLik = 0;
  for (let i = 0; i < n; i++) logLik += y[i] ? Math.log(Math.max(1e-300, mu[i])) : Math.log(Math.max(1e-300, 1 - mu[i]));

  return { names: ['(intercept)', ...design.names], coef, se, z, cov, converged, iterations, logLik, n, ridge, aliased, stabilised };
}

/** Predicted probabilities for the rows of a design with the same columns as the fit. */
export function predict(fit: Pick<LogisticFit, 'coef'>, design: Pick<Design, 'X' | 'n' | 'p'>): Float64Array {
  const { X, n, p } = design;
  if (fit.coef.length !== p + 1) throw new Error(`predict: fit has ${fit.coef.length - 1} features, design has ${p}`);
  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    let eta = fit.coef[0];
    for (let j = 0; j < p; j++) eta += X[i * p + j] * fit.coef[j + 1];
    out[i] = sigmoid(eta);
  }
  return out;
}

/* ---------- scoring a set of probabilities ---------- */

/** Mean negative log-likelihood: −(1/n) Σ [y ln p + (1 − y) ln(1 − p)]. Lower is better. */
export function logLoss(p: ArrayLike<number>, y: ArrayLike<number>, eps = 1e-12): number {
  let s = 0;
  for (let i = 0; i < p.length; i++) { const q = Math.min(1 - eps, Math.max(eps, p[i])); s -= y[i] ? Math.log(q) : Math.log(1 - q); }
  return p.length ? s / p.length : NaN;
}

/** Brier score: (1/n) Σ (p − y)². Lower is better. */
export function brier(p: ArrayLike<number>, y: ArrayLike<number>): number {
  let s = 0;
  for (let i = 0; i < p.length; i++) s += (p[i] - y[i]) ** 2;
  return p.length ? s / p.length : NaN;
}

/**
 * Area under the ROC curve = probability that a randomly chosen goal received a higher prediction than a
 * randomly chosen non-goal (ties count one half). Computed from mid-ranks (Mann–Whitney U).
 */
export function auc(p: ArrayLike<number>, y: ArrayLike<number>): number {
  const n = p.length;
  const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => p[a] - p[b]);
  let pos = 0, rankSum = 0;
  for (let i = 0; i < n;) {
    let j = i;
    while (j + 1 < n && p[order[j + 1]] === p[order[i]]) j++;
    const r = (i + j) / 2 + 1;
    for (let k = i; k <= j; k++) if (y[order[k]]) { pos++; rankSum += r; }
    i = j + 1;
  }
  const neg = n - pos;
  if (pos === 0 || neg === 0) return NaN;
  return (rankSum - (pos * (pos + 1)) / 2) / (pos * neg);
}

export interface CalibrationBin { lo: number; hi: number; n: number; meanPredicted: number; observed: number; goals: number }

/**
 * Calibration table: sort the predictions into bins and compare the mean prediction with the observed
 * frequency in each. 'quantile' bins hold equal counts; 'uniform' bins have equal width on [0, max p].
 */
export function calibrationTable(p: ArrayLike<number>, y: ArrayLike<number>, bins = 10, mode: 'quantile' | 'uniform' = 'quantile'): CalibrationBin[] {
  const n = p.length;
  if (!n) return [];
  const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => p[a] - p[b]);
  const out: CalibrationBin[] = [];
  const push = (from: number, to: number, lo: number, hi: number) => {
    if (to <= from) return;
    let sp = 0, sy = 0;
    for (let k = from; k < to; k++) { sp += p[order[k]]; sy += y[order[k]] ? 1 : 0; }
    out.push({ lo, hi, n: to - from, meanPredicted: sp / (to - from), observed: sy / (to - from), goals: sy });
  };
  if (mode === 'quantile') {
    for (let b = 0; b < bins; b++) {
      const from = Math.floor((b * n) / bins), to = Math.floor(((b + 1) * n) / bins);
      if (to > from) push(from, to, p[order[from]], p[order[to - 1]]);
    }
  } else {
    const max = p[order[n - 1]] || 1;
    let from = 0;
    for (let b = 0; b < bins; b++) {
      const hi = (max * (b + 1)) / bins;
      let to = from;
      while (to < n && (p[order[to]] <= hi || b === bins - 1)) to++;
      push(from, to, (max * b) / bins, hi);
      from = to;
    }
  }
  return out;
}

/** Expected calibration error: Σ (n_b / n) · |observed_b − meanPredicted_b|. */
export function calibrationError(table: readonly CalibrationBin[]): number {
  const n = table.reduce((s, b) => s + b.n, 0);
  return n ? table.reduce((s, b) => s + (b.n / n) * Math.abs(b.observed - b.meanPredicted), 0) : NaN;
}

/** Split game ids at random into a training and a test set; whole games go to one side. */
export function splitByGame(gameIds: readonly number[], testFraction: number, rng: Rng): { train: number[]; test: number[] } {
  const unique = [...new Set(gameIds)].sort((a, b) => a - b);
  const shuffled = rng.shuffle(unique);
  const nTest = Math.min(unique.length - 1, Math.max(unique.length > 1 ? 1 : 0, Math.round(unique.length * testFraction)));
  return { test: shuffled.slice(0, nTest).sort((a, b) => a - b), train: shuffled.slice(nTest) };
}
