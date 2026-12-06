import type { Course } from '../../schema.ts';

export const course: Course = {
  id: 'shooting-mechanics',
  code: 'SKB 211',
  title: 'Shooting Mechanics',
  department: 'skills',
  phase: 2,
  status: 'open',
  description: 'The wrist shot, the snap shot and the slap shot as three solutions to the same problem: getting the puck fast and accurately to a target before a goaltender can react. The course follows the sequence of body, stick and puck in each, models the stick as a spring in the Biomechanics Lab, reads what laboratory studies measured on small samples — and spends a seminar on the question every player asks, which flex to use, where the studies disagree.',
  outcomes: [
    'Describe the sequence of events in each of the principal shot types, and which parts of the description are measured.',
    'Explain the role of stick flex in storing and returning energy, and compute the energy a given bend stores.',
    'Relate release time, puck speed and accuracy as competing demands on a shot, using flight time and the reaction budget.',
    'Report what a published study of shooting measured without overstating it, and say where studies of stick stiffness conflict.',
  ],
  // The catalogue named stick-and-puck (SKB 210); until that course opens, the stick model of Biomechanics I is the foundation.
  prerequisites: ['biomechanics-of-movement'],
  lessons: [
    'shooting-mechanics.1-three-shots',
    'shooting-mechanics.2-the-stick-as-a-spring',
    'shooting-mechanics.3-the-body-behind-the-shot',
    'shooting-mechanics.4-speed-time-accuracy',
    'shooting-mechanics.5-seminar-which-flex',
    'shooting-mechanics.6-lab-a-shot',
  ],
  examTaskIds: [
    'shooting-mechanics.mph',
    'shooting-mechanics.skill-or-stick',
    'shooting-mechanics.contact-time',
    'shooting-mechanics.stored-energy',
    'shooting-mechanics.flight-time',
    'shooting-mechanics.game-or-lab',
    'shooting-mechanics.trunk-class',
    'shooting-mechanics.habitual-flex',
    'shooting-mechanics.explain-flex',
    'shooting-mechanics.flex-critique',
    'shooting-mechanics.shot-report',
  ],
  research: {
    question: 'Does the stick or the shooter make the shot?',
    brief: 'From the Library’s shooting studies, separate the effects attributed to the stick (stiffness, type) from those attributed to the player (skill, strength, height, trunk rotation, timing). For each, give the sample, the design (comparison of groups, correlation, crossover) and the size of the effect where the record gives it. Then design a study that could separate the two for one shot type, and say what result would show that the stick matters.',
  },
  crossLinks: ['biomechanics-of-movement', 'goaltending-geometry', 'skating-stride', 'womens-hockey'],
};
