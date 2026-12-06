/**
 * Atlas — goaltending geometry (course SKB 230). Definitions are geometry (M) unless they report
 * a measurement; no goaltender speed, reaction time or save rate is stated as fact.
 */
import type { Concept } from '../schema.ts';

export const concepts: Concept[] = [
  {
    id: 'mouth-angle', name: 'Mouth angle', de: 'Öffnungswinkel des Tores', deCoined: true, department: 'skills', cls: 'M',
    definition: 'The angle the two goal posts subtend at the puck: ω = arctan((y + W/2)/x) − arctan((y − W/2)/x) for a puck x in front of the goal line and y off centre, W the width of the goal. Positions of equal mouth angle lie on circles through both posts; at a fixed distance the angle shrinks roughly with the cosine of the angle off centre.',
    rules: ['nhl.goal.width', 'iihf.goal.width'],
    relations: [
      { type: 'prerequisite-of', to: 'central-projection' },
      { type: 'related-to', to: 'goal-scored' },
      { type: 'related-to', to: 'net-coverage' },
    ],
  },
  {
    id: 'central-projection', name: 'Central projection', de: 'Zentralprojektion', department: 'skills', cls: 'M',
    definition: 'Projection of an object onto the goal plane along straight lines from the puck. A flat block of width w square to the puck at depth g, with the puck D from the goal line, casts a shadow k·w wide with k = D/(D − g); areas grow by k².',
    relations: [
      { type: 'prerequisite-of', to: 'net-coverage' },
      { type: 'related-to', to: 'goaltender-depth' },
    ],
  },
  {
    id: 'goaltender-depth', name: 'Goaltender depth', de: 'Torhütertiefe', deCoined: true, department: 'skills', cls: 'M',
    definition: 'How far the goaltender stands out from the goal, measured either perpendicular to the goal line or as distance from the middle of the goal line along the line to the puck. Depth sets the scale factor of the shadow and the length of every lateral movement.',
    relations: [
      { type: 'instance-of', to: 'goaltender' },
      { type: 'related-to', to: 'goal-crease' },
      { type: 'prerequisite-of', to: 'depth-tradeoff' },
    ],
  },
  {
    id: 'net-coverage', name: 'Net coverage', de: 'Torabdeckung', deCoined: true, department: 'skills', cls: 'M',
    definition: 'The share of the goal mouth hidden by the goaltender’s shadow as seen from the puck. For a block of width w straight in front, full coverage of width W begins at depth g* = D(1 − w/W). Off centre, a block centred on the line to the middle of the goal leaves a gap at the near post, because the bisector of the mouth angle meets the goal line nearer that post.',
    rules: ['nhl.goal.width'],
    relations: [
      { type: 'related-to', to: 'mouth-angle' },
      { type: 'related-to', to: 'square-to-the-puck' },
    ],
  },
  {
    id: 'square-to-the-puck', name: 'Square to the puck', de: 'Frontal zum Puck', deCoined: true, department: 'skills', cls: 'C',
    definition: 'The coaching term for a goaltender whose body faces the puck. In the block model a turn through β narrows the width seen from the puck to w·cos β: 6 % at 20°, 13 % at 30°, 29 % at 45°. The term is a convention; the cosine is geometry.',
    relations: [
      { type: 'related-to', to: 'net-coverage' },
      { type: 'related-to', to: 'goaltender' },
    ],
  },
  {
    id: 'depth-tradeoff', name: 'Depth trade-off', de: 'Zielkonflikt der Tiefe', deCoined: true, department: 'skills', cls: 'M',
    definition: 'The gain in coverage from standing out set against the path it costs when the puck moves. To stay on angle when the shot line turns through Δ, a goaltender at depth g travels s = 2 g sin(Δ/2); with reaction time τ, constant acceleration a and time T, the deepest on-time depth is g_max = a (T − τ)²/(4 sin(Δ/2)). Every input to g_max except the geometry is an assumption.',
    relations: [
      { type: 'related-to', to: 'goaltender-depth' },
      { type: 'related-to', to: 'reaction-budget' },
    ],
  },
  {
    id: 'reaction-budget', name: 'Reaction budget', de: 'Reaktionsbudget', deCoined: true, department: 'skills', cls: 'M',
    definition: 'The time left for movement after reaction: the puck’s flight time minus the goaltender’s reaction time. Inside the distance v·τ a save cannot respond to the flight and must already be in place. The Library holds a general-population simple reaction time (231 ms) and laboratory shot speeds, not goaltender or game values.',
    sources: ['woods-2015-simple-reaction-time', 'wu-2002-slap-wrist-shots-thesis'],
    relations: [
      { type: 'related-to', to: 'depth-tradeoff' },
      { type: 'related-to', to: 'quiet-eye' },
    ],
  },
  {
    id: 'quiet-eye', name: 'Quiet eye', de: 'Quiet Eye (ruhiger Blick)', department: 'skills', cls: 'E',
    definition: 'The final fixation before a movement begins. In the one verified goaltender study (wrist shots from 5 m and 10 m, read in abstract) it fell on the puck or stick in 70.53 % of trials and began earlier and lasted longer on saves (952.3 ms) than on goals (826.1 ms).',
    sources: ['panchuk-2006-gaze-behaviors-goaltenders'],
    relations: [
      { type: 'related-to', to: 'reaction-budget' },
      { type: 'related-to', to: 'goaltender' },
    ],
  },
  {
    id: 'lateral-movement', name: 'Lateral movement', de: 'Seitwärtsbewegung', deCoined: true, department: 'skills', cls: 'M',
    definition: 'The goaltender’s movement across the front of the goal from the on-angle position for one puck location to that for another. If both positions lie at depth g from the middle of the goal line and the line to the puck turns through an angle Δ there, the straight path between them is 2·g·sin(Δ/2): greater depth lengthens every lateral movement in proportion.',
    relations: [
      { type: 'related-to', to: 'goaltender-depth' },
      { type: 'related-to', to: 'depth-tradeoff' },
      { type: 'related-to', to: 'square-to-the-puck' },
    ],
  },
];
