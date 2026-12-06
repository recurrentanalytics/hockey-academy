import { describe, expect, it } from 'vitest';
import { area, clipConvex, convexHull, curtain, rectangle, signedArea, unionArea } from './polygon.ts';
import { buildSilhouette, castShadow, coverage, facingTangent, magnification, projectPoint, projectShape, PRESETS } from './projection.ts';
import type { Mouth, PlanePt, Puck, UprightShape } from './types.ts';

const M: Mouth = { width: 2, height: 1 }; // round numbers for hand computation
/** a rectangle parallel to the goal line: u from u0 to u1, at depth d, between heights z0 and z1 */
const flat = (u0: number, u1: number, d: number, z0: number, z1: number): UprightShape => ({
  origin: { u: 0, d }, tangent: { u: 1, d: 0 },
  outline: [{ s: u0, z: z0 }, { s: u1, z: z0 }, { s: u1, z: z1 }, { s: u0, z: z1 }],
});
const bounds = (p: PlanePt[]) => ({
  u0: Math.min(...p.map((q) => q.u)), u1: Math.max(...p.map((q) => q.u)),
  z0: Math.min(...p.map((q) => q.z)), z1: Math.max(...p.map((q) => q.z)),
});

describe('polygon toolkit', () => {
  it('shoelace area and winding', () => {
    const r = rectangle(0, 0, 2, 1);
    expect(signedArea(r)).toBeCloseTo(2, 12);
    expect(signedArea([...r].reverse())).toBeCloseTo(-2, 12);
  });
  it('Sutherland–Hodgman: a triangle cut by a square', () => {
    // triangle (0,0) (4,0) (0,4) ∩ square [0,2]² = the square minus nothing below x+y=4 → area 4
    expect(area(clipConvex([{ u: 0, z: 0 }, { u: 4, z: 0 }, { u: 0, z: 4 }], rectangle(0, 0, 2, 2)))).toBeCloseTo(4, 12);
    // triangle (0,0) (3,0) (0,3) ∩ square [0,2]²: square (4) minus the corner triangle beyond x+y=3 (½·1·1)
    expect(area(clipConvex([{ u: 0, z: 0 }, { u: 3, z: 0 }, { u: 0, z: 3 }], rectangle(0, 0, 2, 2)))).toBeCloseTo(3.5, 12);
    // clockwise subject and clip give the same answer
    expect(area(clipConvex([{ u: 0, z: 3 }, { u: 3, z: 0 }, { u: 0, z: 0 }], [...rectangle(0, 0, 2, 2)].reverse()))).toBeCloseTo(3.5, 12);
    expect(clipConvex(rectangle(5, 5, 6, 6), rectangle(0, 0, 2, 2))).toEqual([]);
  });
  it('union by inclusion–exclusion does not count overlaps twice', () => {
    const a = rectangle(0, 0, 2, 2), b = rectangle(1, 1, 3, 3), c = rectangle(1, 0, 3, 2);
    expect(unionArea([a, b])).toBeCloseTo(7, 12);          // 4 + 4 − 1
    expect(unionArea([a, b, c])).toBeCloseTo(8, 12);       // the 3×3 square minus two unit corners… = 9 − 1 = 8
    expect(unionArea([a, a, a])).toBeCloseTo(4, 12);
    expect(unionArea([a, rectangle(5, 5, 6, 6)])).toBeCloseTo(5, 12);
  });
  it('convex hull and curtain', () => {
    expect(area(convexHull([{ u: 0, z: 0 }, { u: 1, z: 0 }, { u: 1, z: 1 }, { u: 0, z: 1 }, { u: 0.5, z: 0.5 }]))).toBeCloseTo(1, 12);
    // a unit square floating between z = 2 and 3, dropped to the floor z = 0 → 1 × 3
    expect(area(curtain(rectangle(0, 2, 1, 3), 0))).toBeCloseTo(3, 12);
  });
});

describe('central projection', () => {
  it('a point: t = D / (D − d)', () => {
    const p = projectPoint({ u: 0, d: 10, h: 0 }, { u: 1, d: 5, z: 1 })!;
    expect(p.u).toBeCloseTo(2, 12); expect(p.z).toBeCloseTo(2, 12);
    // off-axis puck with a release height: u' = 3 + 1.25·(1 − 3) = 0.5, z' = 0.4 + 1.25·(1 − 0.4) = 1.15
    const q = projectPoint({ u: 3, d: 10, h: 0.4 }, { u: 1, d: 2, z: 1 })!;
    expect(q.u).toBeCloseTo(0.5, 12); expect(q.z).toBeCloseTo(1.15, 12);
    expect(projectPoint({ u: 0, d: 10, h: 0 }, { u: 0, d: 10, z: 0 })).toBeNull();
    expect(projectPoint({ u: 0, d: 10, h: 0 }, { u: 0, d: 12, z: 0 })).toBeNull();
  });

  it('on-axis rectangle: the shadow is the silhouette scaled by exactly D / (D − g) in both directions', () => {
    for (const [D, g, h] of [[10, 2, 0], [10, 2, 0.5], [7.3, 1.1, 0.25], [20, 5, 1.0], [3, 2.5, 0.1]] as const) {
      const w = 0.9, H = 0.7, k = magnification(D, g);
      const s = projectShape({ u: 0, d: D, h }, flat(-w / 2, w / 2, g, 0, H));
      const b = bounds(s);
      expect(b.u1 - b.u0).toBeCloseTo(w * k, 10);
      expect(b.z1 - b.z0).toBeCloseTo(H * k, 10);
      expect(b.u0).toBeCloseTo(-b.u1, 10);              // stays centred
      expect(b.z0).toBeCloseTo(h * (1 - k), 10);        // the foot of the block falls at or below the ice
      expect(area(s)).toBeCloseTo(w * H * k * k, 10);   // area scales by k²
    }
    expect(magnification(10, 2)).toBeCloseTo(1.25, 12);
  });

  it('g = 0 gives the silhouette itself', () => {
    for (const puck of [{ u: 0, d: 10, h: 0 }, { u: 4, d: 6, h: 0.8 }] as Puck[]) {
      const s = projectShape(puck, flat(-0.4, 0.5, 0, 0.1, 0.9));
      const b = bounds(s);
      expect(b.u0).toBeCloseTo(-0.4, 12); expect(b.u1).toBeCloseTo(0.5, 12);
      expect(b.z0).toBeCloseTo(0.1, 12); expect(b.z1).toBeCloseTo(0.9, 12);
    }
    const r = castShadow({ u: 0, d: 10, h: 0 }, [flat(-0.5, 0.5, 0, 0, 0.5)], M);
    expect(r.coveredArea).toBeCloseTo(0.5, 12);
    expect(r.coveredFraction).toBeCloseTo(0.25, 12);
  });

  it('hand case: every part of the mouth is accounted for', () => {
    // D = 10, g = 2 → k = 1.25. Block 1 × 0.5 → shadow 1.25 × 0.625 = 0.78125 m² of a 2 × 1 mouth.
    const r = castShadow({ u: 0, d: 10, h: 0 }, [flat(-0.5, 0.5, 2, 0, 0.5)], M);
    expect(r.coveredArea).toBeCloseTo(0.78125, 12);
    expect(r.coveredFraction).toBeCloseTo(0.390625, 12);
    expect(r.open.left.area).toBeCloseTo(0.375, 12);
    expect(r.open.right.area).toBeCloseTo(0.375, 12);
    expect(r.open.above.area).toBeCloseTo(0.46875, 12);
    expect(r.open.under.area).toBeCloseTo(0, 12);
    expect(r.span!.uMin).toBeCloseTo(-0.625, 12); expect(r.span!.uMax).toBeCloseTo(0.625, 12);
    const o = r.open;
    expect(o.left.area + o.right.area + o.above.area + o.under.area + r.coveredArea).toBeCloseTo(r.mouthArea, 12);
  });

  it('hand case: a block beside the centre line is clipped at the post', () => {
    // block u ∈ [0, 1] at g = 2 → shadow u ∈ [0, 1.25], z ∈ [0, 0.625]; the post at u = 1 cuts it to 1 × 0.625
    const r = castShadow({ u: 0, d: 10, h: 0 }, [flat(0, 1, 2, 0, 0.5)], M);
    expect(r.coveredArea).toBeCloseTo(0.625, 12);
    expect(r.open.left.area).toBeCloseTo(1, 12);
    expect(r.open.right.area).toBeCloseTo(0, 12);
    expect(r.open.above.area).toBeCloseTo(0.375, 12);
  });

  it('hand case: a floating piece leaves open net under it', () => {
    // piece u ∈ [0.5, 0.75], z ∈ [0.4, 0.6] at g = 2 → u' ∈ [0.625, 0.9375], z' ∈ [0.5, 0.75]
    const r = castShadow({ u: 0, d: 10, h: 0 }, [flat(0.5, 0.75, 2, 0.4, 0.6)], M);
    expect(r.coveredArea).toBeCloseTo(0.078125, 12);
    expect(r.open.left.area).toBeCloseTo(1.625, 12);
    expect(r.open.right.area).toBeCloseTo(0.0625, 12);
    expect(r.open.above.area).toBeCloseTo(0.078125, 12);
    expect(r.open.under.area).toBeCloseTo(0.15625, 12);
  });

  it('a silhouette wide and tall enough covers 100 %', () => {
    // g = 5 doubles a 1 × 0.5 block to exactly the 2 × 1 mouth
    expect(castShadow({ u: 0, d: 10, h: 0 }, [flat(-0.5, 0.5, 5, 0, 0.5)], M).coveredFraction).toBeCloseTo(1, 12);
    const r = castShadow({ u: 1.5, d: 8, h: 0.3 }, [flat(-3, 3, 1, 0, 3)], M);
    expect(r.coveredFraction).toBeCloseTo(1, 12);
    expect(r.openFraction).toBeCloseTo(0, 12);
    expect(r.open.left.area + r.open.right.area + r.open.above.area + r.open.under.area).toBeCloseTo(0, 12);
  });

  it('a raised release point looks over a low block', () => {
    // h = 1, block top 0.5 at g = 2 (k = 1.25): top edge lands at 1 + 1.25·(0.5 − 1) = 0.375 < 0.5·1.25
    const low = castShadow({ u: 0, d: 10, h: 1 }, [flat(-0.5, 0.5, 2, 0, 0.5)], M);
    expect(low.coveredArea).toBeCloseTo(1.25 * 0.375, 12);
    const ice = castShadow({ u: 0, d: 10, h: 0 }, [flat(-0.5, 0.5, 2, 0, 0.5)], M);
    expect(low.coveredArea).toBeLessThan(ice.coveredArea);
  });

  it('only what stands between the puck and the goal plane counts', () => {
    expect(castShadow({ u: 0, d: 5, h: 0 }, [flat(-1, 1, 6, 0, 2)], M).coveredFraction).toBe(0);   // behind the puck
    expect(castShadow({ u: 0, d: 5, h: 0 }, [flat(-1, 1, -0.5, 0, 2)], M).coveredFraction).toBe(0); // behind the goal plane
    expect(castShadow({ u: 0, d: -1, h: 0 }, [flat(-1, 1, 0.5, 0, 2)], M).coveredFraction).toBe(0);  // puck behind the goal line
    // a slanted piece that crosses the goal plane: only its front half (s ≥ 0, i.e. d ≥ 0) casts a shadow
    const slanted: UprightShape = { origin: { u: 0, d: 0 }, tangent: { u: Math.SQRT1_2, d: Math.SQRT1_2 }, outline: [{ s: -1, z: 0 }, { s: 1, z: 0 }, { s: 1, z: 0.5 }, { s: -1, z: 0.5 }] };
    const sh = projectShape({ u: 0, d: 10, h: 0 }, slanted);
    expect(Math.min(...sh.map((p) => p.u))).toBeCloseTo(0, 12);
  });

  it('two overlapping pieces are not counted twice', () => {
    const one = castShadow({ u: 0, d: 10, h: 0 }, [flat(-0.5, 0.5, 2, 0, 0.5)], M).coveredArea;
    const two = castShadow({ u: 0, d: 10, h: 0 }, [flat(-0.5, 0.5, 2, 0, 0.5), flat(-0.5, 0.5, 2, 0, 0.5)], M).coveredArea;
    expect(two).toBeCloseTo(one, 12);
    // a second piece at a different depth whose shadow lies inside the first adds nothing
    const nested = castShadow({ u: 0, d: 10, h: 0 }, [flat(-0.5, 0.5, 2, 0, 0.5), flat(-0.2, 0.2, 1, 0, 0.3)], M).coveredArea;
    expect(nested).toBeCloseTo(one, 12);
  });
});

describe('model goalkeeper', () => {
  const NHLish: Mouth = { width: 1.8288, height: 1.2192 };
  it('a block square to the puck is perpendicular to the puck line', () => {
    const c = { u: 0.4, d: 1.2 }, p = { u: 3, d: 9 };
    const t = facingTangent(c, p);
    expect(t.u * (p.u - c.u) + t.d * (p.d - c.d)).toBeCloseTo(0, 12);
    expect(Math.hypot(t.u, t.d)).toBeCloseTo(1, 12);
    expect(t.u).toBeGreaterThan(0);
    const f = facingTangent({ u: 0, d: 1 }, { u: 0, d: 9 });
    expect(f.u).toBeCloseTo(1, 12); expect(f.d).toBeCloseTo(0, 12);
  });
  it('mirror symmetry: mirrored puck and goalkeeper give mirrored openings', () => {
    const spec = { width: 0.8, height: 1.0, extension: { reach: 0.2, low: 0.4, high: 0.7 } };
    const a = castShadow({ u: 3, d: 8, h: 0.2 }, buildSilhouette(spec, { u: 0.6, d: 1.5 }, { u: 3, d: 8 }), NHLish);
    const b = castShadow({ u: -3, d: 8, h: 0.2 }, buildSilhouette(spec, { u: -0.6, d: 1.5 }, { u: -3, d: 8 }), NHLish);
    expect(a.coveredFraction).toBeCloseTo(b.coveredFraction, 12);
    expect(a.open.left.area).toBeCloseTo(b.open.right.area, 12);
    expect(a.open.right.area).toBeCloseTo(b.open.left.area, 12);
    expect(a.open.above.area).toBeCloseTo(b.open.above.area, 12);
    expect(a.open.under.area).toBeCloseTo(b.open.under.area, 12);
  });
  it('on the axis the openings left and right are equal', () => {
    const r = castShadow({ u: 0, d: 9, h: 0 }, buildSilhouette({ width: 0.8, height: 1 }, { u: 0, d: 1 }, { u: 0, d: 9 }), NHLish);
    expect(r.open.left.area).toBeCloseTo(r.open.right.area, 12);
    // 0.8 × 1 at g = 1, D = 9 → k = 1.125 → 0.9 × 1.125
    expect(r.coveredArea).toBeCloseTo(0.9 * 1.125, 12);
  });
  it('coming out never uncovers net (on angle, on the axis and off it)', () => {
    for (const puck of [{ u: 0, d: 9, h: 0 }, { u: 4, d: 7, h: 0.3 }] as Puck[]) {
      let prev = -1;
      for (let g = 0; g <= 4; g += 0.25) {
        const c = coverage(puck, PRESETS.block, { u: (puck.u * g) / puck.d, d: g }, NHLish);
        expect(c).toBeGreaterThanOrEqual(prev - 1e-12); prev = c;
      }
      expect(prev).toBeGreaterThan(0.6);
    }
  });
  it('hands add their own shadow and leave gaps under them', () => {
    const puck = { u: 0, d: 9, h: 0 }, c = { u: 0, d: 1 };
    const bare = castShadow(puck, buildSilhouette({ width: 0.8, height: 1 }, c, puck), NHLish);
    const hands = castShadow(puck, buildSilhouette({ width: 0.8, height: 1, extension: { reach: 0.2, low: 0.4, high: 0.7 } }, c, puck), NHLish);
    // each hand 0.2 × 0.3, magnified 1.125² → 2 · 0.06 · 1.265625
    expect(hands.coveredArea - bare.coveredArea).toBeCloseTo(2 * 0.06 * 1.265625, 12);
    // under each hand: 0.2·1.125 wide, from the ice to 0.4·1.125
    expect(hands.open.under.area).toBeCloseTo(2 * 0.225 * 0.45, 12);
    expect(bare.open.under.area).toBeCloseTo(0, 12);
  });
  it('turning away from square shrinks the shadow', () => {
    const puck = { u: 0, d: 9, h: 0 }, c = { u: 0, d: 1 };
    const sq = coverage(puck, { width: 0.8, height: 1 }, c, NHLish, 0);
    const turned = coverage(puck, { width: 0.8, height: 1 }, c, NHLish, 40);
    expect(turned).toBeLessThan(sq);
  });
});
