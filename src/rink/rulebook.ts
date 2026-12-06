/**
 * Rink specifications as the rulebooks state them, in the rulebooks' own units.
 * Every number carries the id of a record in research/verified/rules_facts.json;
 * `src/rink/rulebook.test.ts` fails if a value here disagrees with a verified record.
 */
export type Standard = 'NHL' | 'IIHF';

export interface Sourced {
  value: number;
  /** id of the verified rule record this value rests on */
  fact: string;
  /** set when the value is not the record's own number but follows from it; says how */
  derived?: string;
}

export interface RinkSpec {
  standard: Standard;
  label: string;
  unit: 'ft' | 'm';
  /** all lengths below are in `unit` */
  length: Sourced;
  width: Sourced;
  cornerRadius: Sourced;
  goalLineFromEnd: Sourced;
  /** distance from the end boards to the far (neutral-zone side) edge of the blue line */
  blueLineFarEdgeFromEnd: Sourced;
  blueLineWidth: Sourced;
  centreLineWidth: Sourced;
  goalLineWidth: Sourced;
  goalWidth: Sourced;
  goalHeight: Sourced;
  goalDepth: Sourced;
  /** crease = strip of this width ∩ disc of `creaseRadius` centred on the middle of the goal line */
  creaseWidth: Sourced;
  creaseRadius: Sourced;
  faceoffCircleRadius: Sourced;
  faceoffSpotDiameter: Sourced;
  centreSpotDiameter: Sourced;
  endSpotFromGoalLine: Sourced;
  endSpotFromAxis: Sourced;
  neutralSpotFromBlueLine: Sourced;
  refereeCreaseRadius: Sourced;
  /** goalkeeper's restricted area ("trapezoid"): total width on the goal line and at the end boards; null if the code has none */
  trapezoid: { atGoalLine: Sourced; atEndBoards: Sourced } | null;
}

const ft = (value: number, fact: string, derived?: string): Sourced => ({ value, fact, derived });
const IN = 1 / 12;

export const NHL: RinkSpec = {
  standard: 'NHL',
  label: 'NHL',
  unit: 'ft',
  length: ft(200, 'nhl.rink.length'),
  width: ft(85, 'nhl.rink.width'),
  cornerRadius: ft(28, 'nhl.rink.cornerRadius'),
  goalLineFromEnd: ft(11, 'nhl.goalLine.fromEndBoards'),
  blueLineFarEdgeFromEnd: ft(75, 'nhl.blueLine.position', 'Rule 1.5 draws the blue lines 64 ft out from the goal lines; 11 ft + 64 ft = 75 ft, the figure on the official rink diagram, which also shows the 50 ft neutral zone'),
  blueLineWidth: ft(12 * IN, 'nhl.blueLine.width'),
  centreLineWidth: ft(12 * IN, 'nhl.centreLine.width'),
  goalLineWidth: ft(2 * IN, 'nhl.goalLine.width'),
  goalWidth: ft(6, 'nhl.goal.width'),
  goalHeight: ft(4, 'nhl.goal.height'),
  goalDepth: ft(40 * IN, 'nhl.goal.depth'),
  creaseWidth: ft(8, 'nhl.crease.width'),
  creaseRadius: ft(6, 'nhl.crease.radius'),
  faceoffCircleRadius: ft(15, 'nhl.faceoff.circle.radius'),
  faceoffSpotDiameter: ft(2, 'nhl.faceoff.spot.diameter'),
  centreSpotDiameter: ft(12 * IN, 'nhl.faceoff.centreSpot.diameter'),
  endSpotFromGoalLine: ft(20, 'nhl.faceoff.endZoneSpot.fromGoalLine'),
  endSpotFromAxis: ft(22, 'nhl.faceoff.endZoneSpot.fromCentreAxis'),
  neutralSpotFromBlueLine: ft(5, 'nhl.faceoff.neutralSpot.fromBlueLine'),
  refereeCreaseRadius: ft(10, 'nhl.refereeCrease.radius'),
  trapezoid: { atGoalLine: ft(22, 'nhl.restrictedArea.goalLineWidth'), atEndBoards: ft(28, 'nhl.restrictedArea.endBoardsWidth') },
};

const m = (value: number, fact: string, derived?: string): Sourced => ({ value, fact, derived });

export const IIHF: RinkSpec = {
  standard: 'IIHF',
  label: 'IIHF (30 m)',
  unit: 'm',
  length: m(60, 'iihf.rink.length'),
  width: m(30, 'iihf.rink.width', 'Rule 1.2 permits any width from 26 m to 30 m; the Academy draws the widest sheet, the classic international surface'),
  cornerRadius: m(8.5, 'iihf.rink.cornerRadius', 'Rule 1.2 permits 7.0 m to 8.5 m; drawn at the upper end'),
  goalLineFromEnd: m(4, 'iihf.goalLine.fromEndBoards'),
  blueLineFarEdgeFromEnd: m(22.5, 'iihf.blueLine.position'),
  blueLineWidth: m(0.3, 'iihf.blueLine.width'),
  centreLineWidth: m(0.3, 'iihf.centreLine.width'),
  goalLineWidth: m(0.05, 'iihf.goalLine.width'),
  goalWidth: m(1.83, 'iihf.goal.width'),
  goalHeight: m(1.22, 'iihf.goal.height'),
  goalDepth: m(1.016, 'nhl.goal.depth', 'the IIHF book states no goal depth; drawn at the 40 in depth of the NHL approved goal frame'),
  creaseWidth: m(2.45, 'iihf.crease.width'),
  creaseRadius: m(1.83, 'iihf.crease.radius'),
  faceoffCircleRadius: m(4.5, 'iihf.faceoff.circle.radius'),
  faceoffSpotDiameter: m(0.6, 'iihf.faceoff.spot.diameter'),
  centreSpotDiameter: m(0.3, 'iihf.faceoff.centreSpot.diameter'),
  endSpotFromGoalLine: m(6, 'iihf.faceoff.endZoneSpot.fromGoalLine'),
  endSpotFromAxis: m(7, 'iihf.faceoff.endZoneSpot.fromCentreAxis'),
  neutralSpotFromBlueLine: m(1.5, 'iihf.faceoff.neutralSpot.fromBlueLine'),
  refereeCreaseRadius: m(3, 'iihf.refereeCrease.radius'),
  trapezoid: { atGoalLine: m(6.8, 'iihf.restrictedArea.goalLineWidth'), atEndBoards: m(8.6, 'iihf.restrictedArea.endBoardsWidth') },
};

export const SPECS: Record<Standard, RinkSpec> = { NHL, IIHF };
export const FT = 0.3048;
