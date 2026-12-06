/**
 * Static balance in the frontal plane: a rigid body standing on two blades.
 *
 * The base of support is the segment between the two contacts (width w). The body is in static balance
 * while the vertical through its centre of mass falls inside that segment. A horizontal push F applied at
 * the height h of the centre of mass tips the body about the far blade when its moment F·h exceeds the
 * restoring moment of the weight, m·g·(distance from the projection to that blade).
 */
import { G, toDeg } from './constants.ts';

export interface StanceInput {
  /** distance between the two blade contacts, m */
  width: number;
  /** height of the centre of mass above the ice, m */
  comHeight: number;
  /** lateral offset of the centre of mass from the midpoint of the stance, m (positive to the right) */
  offset: number;
  mass: number;
  g?: number;
}
export interface StanceResult {
  /** is the projection of the centre of mass inside the base of support? */
  stable: boolean;
  /** distances from the projection to the left and right contacts, m (negative: outside) */
  marginLeft: number; marginRight: number;
  /** share of the weight carried by each blade (statics of a beam on two supports) */
  loadLeft: number; loadRight: number;
  /** angle the body can rotate about each blade before the centre of mass passes over it, degrees */
  tipAngleLeft: number; tipAngleRight: number;
  /** horizontal force at centre-of-mass height that just lifts the opposite blade, N (push towards that side) */
  tipForceLeft: number; tipForceRight: number;
}
export function stance(s: StanceInput): StanceResult {
  const g = s.g ?? G, half = s.width / 2;
  const marginLeft = s.offset + half, marginRight = half - s.offset;
  const stable = marginLeft >= 0 && marginRight >= 0;
  const W = s.mass * g;
  const loadRight = s.width > 0 ? Math.min(1, Math.max(0, marginLeft / s.width)) : 0.5;
  const tip = (margin: number) => (s.comHeight > 0 ? toDeg(Math.atan(Math.max(0, margin) / s.comHeight)) : 90);
  const force = (margin: number) => (s.comHeight > 0 ? (W * Math.max(0, margin)) / s.comHeight : Infinity);
  return {
    stable, marginLeft, marginRight,
    loadLeft: 1 - loadRight, loadRight,
    tipAngleLeft: tip(marginLeft), tipAngleRight: tip(marginRight),
    tipForceLeft: force(marginLeft), tipForceRight: force(marginRight),
  };
}
