/**
 * Seeded pseudo-random numbers. Same seed → same season, on every device.
 *
 * Generator: mulberry32 (a 32-bit state, period 2^32). It is more than adequate for a teaching
 * simulation of ~10^5 events; it is NOT a cryptographic generator.
 */
export type Seed = number | string;

/** FNV-1a hash of a seed and any number of labels to an unsigned 32-bit integer. */
export function hashSeed(seed: Seed, ...labels: (string | number)[]): number {
  const text = [typeof seed === 'number' ? `#${seed}` : seed, ...labels].join('\u0001');
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  // a final avalanche so that neighbouring seeds (1, 2, 3 …) give unrelated streams
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

/** mulberry32: returns a function producing uniform numbers in [0, 1). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Rng {
  private readonly base: number;
  private readonly gen: () => number;
  private spare: number | null = null;

  constructor(seed: Seed, ...labels: (string | number)[]) {
    this.base = hashSeed(seed, ...labels);
    this.gen = mulberry32(this.base);
  }

  /**
   * An independent stream named by `labels`. It depends only on the original seed and the labels,
   * not on how many numbers were already drawn — so game 37 is the same game whether or not
   * game 36 was simulated first.
   */
  fork(...labels: (string | number)[]): Rng { return new Rng(this.base, ...labels); }

  /** uniform on [0, 1) */
  next(): number { return this.gen(); }
  uniform(lo: number, hi: number): number { return lo + (hi - lo) * this.gen(); }
  /** integer in 0 … n−1 */
  int(n: number): number { return Math.floor(this.gen() * n); }
  bernoulli(p: number): boolean { return this.gen() < p; }

  /** Normal variate by the Box–Muller transform (polar form not needed at this scale). */
  normal(mean = 0, sd = 1): number {
    if (this.spare !== null) { const z = this.spare; this.spare = null; return mean + sd * z; }
    let u = 0;
    while (u <= 1e-300) u = this.gen();
    const v = this.gen();
    const r = Math.sqrt(-2 * Math.log(u));
    this.spare = r * Math.sin(2 * Math.PI * v);
    return mean + sd * r * Math.cos(2 * Math.PI * v);
  }

  /** Exponential waiting time with the given rate (mean 1/rate). */
  exponential(rate: number): number {
    let u = 0;
    while (u <= 1e-300) u = this.gen();
    return -Math.log(u) / rate;
  }

  /**
   * Poisson count. Knuth's product method below λ = 30; above that the count is split into
   * independent Poisson halves (a sum of independent Poissons is Poisson), so it stays exact.
   */
  poisson(lambda: number): number {
    if (!(lambda > 0)) return 0;
    if (lambda > 30) { const half = lambda / 2; return this.poisson(half) + this.poisson(half); }
    const limit = Math.exp(-lambda);
    let k = 0, p = this.gen();
    while (p > limit) { k++; p *= this.gen(); }
    return k;
  }

  /** Binomial count by direct summation (n is small wherever the workbench uses it). */
  binomial(n: number, p: number): number {
    let k = 0;
    for (let i = 0; i < n; i++) if (this.gen() < p) k++;
    return k;
  }

  pick<T>(items: readonly T[]): T { return items[this.int(items.length)]; }

  /** Index drawn with probability proportional to `weights`. */
  weighted(weights: readonly number[]): number {
    let total = 0;
    for (const w of weights) total += w;
    let u = this.gen() * total;
    for (let i = 0; i < weights.length; i++) { u -= weights[i]; if (u < 0) return i; }
    return weights.length - 1;
  }

  /** Fisher–Yates shuffle; returns a new array. */
  shuffle<T>(items: readonly T[]): T[] {
    const out = items.slice();
    for (let i = out.length - 1; i > 0; i--) { const j = this.int(i + 1); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  }
}
