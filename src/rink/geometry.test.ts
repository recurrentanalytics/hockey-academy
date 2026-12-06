import { describe, it, expect } from 'vitest';
import {
  getRink, insideRink, clampToRink, halfWidthAt, zoneOf, teamZone, distanceToGoal, angleOffCentre,
  goalMouthAngle, faceoffSpots, inCrease, trapezoidPoints, metresToFeet, boardsPath,
} from './geometry.ts';

const nhl = getRink('NHL');
const iihf = getRink('IIHF');
const ft = (m: number) => metresToFeet(m);

describe('NHL rink derived from the rulebook values', () => {
  it('is 200 × 85 ft', () => {
    expect(ft(nhl.halfLength * 2)).toBeCloseTo(200, 6);
    expect(ft(nhl.halfWidth * 2)).toBeCloseTo(85, 6);
    expect(nhl.halfLength * 2).toBeCloseTo(60.96, 6);
  });
  it('has goal lines 11 ft from the end boards and a 50 ft neutral zone', () => {
    expect(ft(nhl.halfLength - nhl.goalLineX)).toBeCloseTo(11, 6);
    const neutralEdge = nhl.blueLineX - nhl.blueLineWidth / 2;
    expect(ft(neutralEdge * 2)).toBeCloseTo(50, 6);
  });
  it('places end-zone spots 20 ft out and 22 ft off the axis; nine spots in all', () => {
    expect(ft(nhl.goalLineX - nhl.endSpot.x)).toBeCloseTo(20, 6);
    expect(ft(nhl.endSpot.y)).toBeCloseTo(22, 6);
    expect(faceoffSpots(nhl)).toHaveLength(9);
  });
  it('end-zone circles stay on the ice', () => {
    expect(nhl.endSpot.y + nhl.circleRadius).toBeLessThan(nhl.halfWidth);
  });
  it('narrows behind the goal line because of the corner radius', () => {
    // 17 ft into a 28 ft corner: chord half-height = sqrt(28² − 17²) ≈ 22.25 ft
    expect(ft(halfWidthAt(nhl, nhl.goalLineX))).toBeCloseTo(42.5 - 28 + Math.sqrt(28 ** 2 - 17 ** 2), 4);
    expect(halfWidthAt(nhl, 0)).toBe(nhl.halfWidth);
  });
  it('knows the trapezoid', () => {
    const t = trapezoidPoints(nhl, 1)!;
    expect(ft(t[3].y - t[0].y)).toBeCloseTo(22, 6);
    expect(ft(t[2].y - t[1].y)).toBeCloseTo(28, 6);
  });
});

describe('IIHF rink', () => {
  it('is 60 m long, drawn at the widest permitted sheet, with a 15 m neutral zone', () => {
    expect(iihf.halfLength * 2).toBe(60);
    expect(iihf.halfWidth * 2).toBe(30);
    expect(iihf.goalLineX).toBeCloseTo(26, 6);
    expect((iihf.blueLineX - iihf.blueLineWidth / 2) * 2).toBeCloseTo(15, 6);
  });
  it('has a goalkeeper restricted area too: 6.80 m on the goal line, 8.60 m at the boards', () => {
    const t = trapezoidPoints(iihf, -1)!;
    expect(t[3].y - t[0].y).toBeCloseTo(6.8, 6);
    expect(t[2].y - t[1].y).toBeCloseTo(8.6, 6);
  });
  it('the crease sides come out at the length the NHL rule states (4 ft 6 in)', () => {
    const depth = Math.sqrt(nhl.creaseRadius ** 2 - nhl.creaseHalfWidth ** 2);
    expect(ft(depth)).toBeCloseTo(4.5, 1);
  });
});

describe('point tests', () => {
  it('rejects the cut-off corners and accepts centre ice', () => {
    expect(insideRink(nhl, { x: 0, y: 0 })).toBe(true);
    expect(insideRink(nhl, { x: nhl.halfLength - 0.2, y: nhl.halfWidth - 0.2 })).toBe(false);
    expect(insideRink(nhl, { x: nhl.halfLength - 0.2, y: 0 })).toBe(true);
    expect(insideRink(nhl, { x: nhl.halfLength + 0.1, y: 0 })).toBe(false);
  });
  it('clamps outside points onto the boards', () => {
    const p = clampToRink(nhl, { x: 100, y: 100 });
    expect(insideRink(nhl, { x: p.x * 0.999, y: p.y * 0.999 })).toBe(true);
    const cx = nhl.halfLength - nhl.cornerRadius, cy = nhl.halfWidth - nhl.cornerRadius;
    expect(Math.hypot(p.x - cx, p.y - cy)).toBeCloseTo(nhl.cornerRadius, 6);
    expect(clampToRink(nhl, { x: 1, y: 2 })).toEqual({ x: 1, y: 2 });
  });
  it('assigns zones, also relative to the attacking direction', () => {
    expect(zoneOf(nhl, 0)).toBe('neutral');
    expect(zoneOf(nhl, 20)).toBe('right-end');
    expect(teamZone(nhl, 20, 1)).toBe('offensive');
    expect(teamZone(nhl, 20, -1)).toBe('defensive');
    expect(teamZone(nhl, -20, 1)).toBe('defensive');
  });
  it('measures shots: distance, angle off centre and goal-mouth angle', () => {
    const slot = { x: nhl.goalLineX - 6, y: 0 };
    expect(distanceToGoal(nhl, slot, 1)).toBeCloseTo(6, 9);
    expect(angleOffCentre(nhl, slot, 1)).toBeCloseTo(0, 9);
    expect(angleOffCentre(nhl, { x: nhl.goalLineX - 5, y: 5 }, 1)).toBeCloseTo(45, 9);
    expect(angleOffCentre(nhl, { x: nhl.goalLineX, y: 5 }, 1)).toBeCloseTo(90, 9);
    // mirrored for the left goal
    expect(angleOffCentre(nhl, { x: -nhl.goalLineX + 5, y: -5 }, -1)).toBeCloseTo(45, 9);
    // the mouth looks wider from close in and vanishes on the goal line
    const near = goalMouthAngle(nhl, slot, 1), far = goalMouthAngle(nhl, { x: nhl.goalLineX - 18, y: 0 }, 1);
    expect(near).toBeGreaterThan(far);
    expect(near).toBeCloseTo((2 * Math.atan(nhl.goalWidth / 2 / 6) * 180) / Math.PI, 6);
    expect(goalMouthAngle(nhl, { x: nhl.goalLineX, y: 8 }, 1)).toBe(0);
  });
  it('knows the crease', () => {
    expect(inCrease(nhl, { x: nhl.goalLineX - 1, y: 0 }, 1)).toBe(true);
    expect(inCrease(nhl, { x: nhl.goalLineX - 2, y: 0 }, 1)).toBe(false);
    expect(inCrease(nhl, { x: nhl.goalLineX + 0.5, y: 0 }, 1)).toBe(false);
  });
  it('draws a closed boards path', () => {
    expect(boardsPath(nhl)).toMatch(/^M.*Z$/);
  });
});
