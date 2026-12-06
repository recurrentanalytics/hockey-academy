/**
 * Atlas — principles of play (course TAC 301 `principles-of-play`).
 * The principles themselves are coaching conventions (C); the two measuring instruments,
 * time-to-intercept and space control, are the Academy's own geometric model (M).
 */
import type { Concept } from '../schema.ts';

export const concepts: Concept[] = [
  {
    id: 'space', name: 'Space', de: 'Raum', department: 'tactics', cls: 'C',
    definition: 'The ice a player or a team can use before an opponent can contest it. Space is not empty ice as such: it is ice that one side can reach first, so it only exists relative to the opponents and to time.',
    relations: [
      { type: 'prerequisite-of', to: 'time-and-space' },
      { type: 'measured-by', to: 'space-control' },
      { type: 'related-to', to: 'width-and-depth' },
    ],
  },
  {
    id: 'time-and-space', name: 'Time and space', de: 'Zeit und Raum', department: 'tactics', cls: 'C',
    definition: 'The coaching shorthand for the puck carrier’s resource: how long he has before the nearest opponent arrives, and how much ice he can reach first. Attackers try to create it, defenders to take it away; the two words describe one quantity seen from two sides.',
    relations: [
      { type: 'measured-by', to: 'time-to-intercept' },
      { type: 'prerequisite-of', to: 'pressure' },
      { type: 'prerequisite-of', to: 'support' },
      { type: 'related-to', to: 'possession' },
    ],
  },
  {
    id: 'time-to-intercept', name: 'Time-to-intercept', de: 'Abfangzeit', deCoined: true, department: 'tactics', cls: 'M',
    definition: 'In the Academy’s model, the earliest time at which a skater can bring his stick to a given point: a reaction time during which he keeps his velocity, then constant acceleration up to a top speed, less the reach of the stick. Every parameter is an assumption the student can change; the model knows nothing of skill, orientation, handedness, deception or fatigue.',
    relations: [
      { type: 'prerequisite-of', to: 'space-control' },
      { type: 'prerequisite-of', to: 'passing-lane' },
      { type: 'related-to', to: 'measurement-vs-model' },
    ],
  },
  {
    id: 'space-control', name: 'Space control', de: 'Raumkontrolle', deCoined: true, department: 'tactics', cls: 'M',
    sources: ['taki-2000-dominant-region'],
    definition: 'In the Academy’s model, the ownership of each point of the ice by the team whose fastest skater can reach it first, softened into a share by the margin between the two arrival times and averaged over a zone. It belongs to the family of ideas that began with the “dominant region” (the region a player can reach earlier than anyone else); it is a construction, not a measurement of play.',
    relations: [
      { type: 'related-to', to: 'measurement-vs-model' },
      { type: 'related-to', to: 'numerical-advantage' },
      { type: 'related-to', to: 'possession' },
    ],
  },
  {
    id: 'pressure', name: 'Pressure', de: 'Druck', department: 'tactics', cls: 'C',
    definition: 'Reducing the time a puck carrier has before an opponent can reach the puck. In the Academy’s model it is read as the time-to-intercept of the nearest opponent to the puck; in coaching it also means the body and stick position that make the carrier’s remaining options worse.',
    relations: [
      { type: 'counters', to: 'time-and-space' },
      { type: 'measured-by', to: 'time-to-intercept' },
      { type: 'prerequisite-of', to: 'forecheck' },
      { type: 'related-to', to: 'gap-control' },
    ],
  },
  {
    id: 'gap-control', name: 'Gap control', de: 'Abstandskontrolle (Gap-Kontrolle)', deCoined: true, department: 'tactics', cls: 'C',
    definition: 'A defender’s management of the distance (the gap) between himself and an oncoming puck carrier. Coaches teach a small gap to deny the carrier time and to confront him near the blue line, at the stated risk of being beaten wide by a faster skater.',
    relations: [
      { type: 'related-to', to: 'pressure' },
      { type: 'counters', to: 'controlled-entry' },
      { type: 'related-to', to: 'blue-line' },
      { type: 'related-to', to: 'odd-man-rush' },
    ],
  },
  {
    id: 'angling', name: 'Angling', de: 'Abdrängen (Angling)', deCoined: true, department: 'tactics', cls: 'C',
    definition: 'Approaching a puck carrier on a line that takes away one side of the ice — usually the middle — so that his remaining options lie towards the boards. The defender steers rather than chases, and the boards end the space he has left open.',
    relations: [
      { type: 'instance-of', to: 'pressure' },
      { type: 'prerequisite-of', to: 'forecheck' },
      { type: 'related-to', to: 'gap-control' },
      { type: 'related-to', to: 'forechecker-roles' },
    ],
  },
  {
    id: 'support', name: 'Support', de: 'Unterstützung', department: 'tactics', cls: 'C',
    definition: 'The positioning of players without the puck so that the carrier can reach them with a pass: close enough for a quick pass, and at an angle that keeps the lane away from the nearest opponent’s stick. In the lane model, support is the work of keeping at least one lane’s margin positive.',
    relations: [
      { type: 'prerequisite-of', to: 'triangulation' },
      { type: 'prerequisite-of', to: 'breakout' },
      { type: 'counters', to: 'pressure' },
      { type: 'related-to', to: 'passing-lane' },
    ],
  },
  {
    id: 'triangulation', name: 'Triangulation', de: 'Dreiecksbildung', department: 'tactics', cls: 'C',
    definition: 'Arranging three attackers as a triangle rather than a line, so that the puck carrier has two passing lanes at clearly different angles and one defender cannot stand near both.',
    relations: [
      { type: 'instance-of', to: 'support' },
      { type: 'related-to', to: 'width-and-depth' },
      { type: 'related-to', to: 'passing-lane' },
      { type: 'related-to', to: 'power-play' },
    ],
  },
  {
    id: 'width-and-depth', name: 'Width and depth', de: 'Breite und Tiefe', department: 'tactics', cls: 'C',
    definition: 'Width is the spread of a team’s players across the sheet, depth their staggering along its length (a player ahead, a player behind the puck). Width lengthens the distances defenders must cover sideways; depth gives the carrier a pass that is not on the same line as the others, and a player behind the puck if it is lost.',
    relations: [
      { type: 'related-to', to: 'space' },
      { type: 'related-to', to: 'triangulation' },
      { type: 'related-to', to: 'offside' },
      { type: 'related-to', to: 'rink' },
    ],
  },
  {
    id: 'passing-lane', name: 'Passing lane', de: 'Passweg', department: 'tactics', cls: 'C',
    definition: 'The straight path of a pass from passer to receiver. A lane is open if the puck is past every point of it before an opponent’s stick can get there; the Academy’s lane model expresses this as a margin in seconds (opponent arrival minus puck arrival at the tightest point).',
    relations: [
      { type: 'measured-by', to: 'time-to-intercept' },
      { type: 'related-to', to: 'support' },
      { type: 'related-to', to: 'breakout' },
      { type: 'related-to', to: 'pressure' },
    ],
  },
  {
    id: 'numerical-advantage', name: 'Numerical advantage', de: 'Überzahl', department: 'tactics', cls: 'C',
    definition: 'Having more players than the opponent in the part of the ice that matters at a given moment. At equal strength it can only be local and temporary: it is created by movement and paid for by having fewer players somewhere else.',
    relations: [
      { type: 'prerequisite-of', to: 'overload' },
      { type: 'prerequisite-of', to: 'odd-man-rush' },
      { type: 'related-to', to: 'strength-state' },
      { type: 'related-to', to: 'power-play' },
    ],
  },
  {
    id: 'overload', name: 'Overload', de: 'Überladen (Overload)', deCoined: true, department: 'tactics', cls: 'C',
    definition: 'A deliberate local numerical advantage: more attackers than defenders are brought into one region of the ice (typically one side of the offensive zone), accepting that another region is left empty.',
    relations: [
      { type: 'instance-of', to: 'numerical-advantage' },
      { type: 'related-to', to: 'space-control' },
      { type: 'related-to', to: 'half-wall' },
      { type: 'related-to', to: 'triangulation' },
    ],
  },
  {
    id: 'odd-man-rush', name: 'Odd-man rush', de: 'Überzahlangriff im Konter', deCoined: true, department: 'tactics', cls: 'C',
    definition: 'An attack in transition in which the attackers outnumber the defenders who are back: 2-on-1, 3-on-2, 3-on-1. It is a numerical advantage that lasts only until a backchecker arrives.',
    relations: [
      { type: 'instance-of', to: 'numerical-advantage' },
      { type: 'related-to', to: 'transition' },
      { type: 'related-to', to: 'offside' },
      { type: 'related-to', to: 'passing-lane' },
    ],
  },
];
