import type { Course } from '../../schema.ts';

export const course: Course = {
  id: 'stick-and-puck',
  code: 'SKB 210',
  title: 'The Stick and the Puck: Handling, Passing and Receiving',
  department: 'skills',
  phase: 2,
  status: 'open',
  description: 'The puck as a regulated object, the stick as the player’s instrument, and what research has measured about handling, passing and receiving — which is less than one would think. The course reads a motion-capture study that found four ways to stickhandle where two were expected, a puck-control test built as a scale of seventeen items, sensors in gloves that recognise passes and fit sticks, and the first study of the one-timer. Where nothing was measured — the biomechanics of a pass, the effect of a stick’s lie or length — it says so and models what it can.',
  outcomes: [
    'Describe the puck and the stick as the rulebooks define them, and the stick as a mechanical system of lever, flex and blade.',
    'Explain what makes a pass receivable in terms of speed, placement and timing, using a model where no measurement exists.',
    'Analyse a puckhandling movement for how it protects or exposes the puck, using the patterns measured in the laboratory.',
    'Judge how puck skills can be measured, and design a test.',
  ],
  prerequisites: ['hockey-knowledge'],
  lessons: [
    'stick-and-puck.1-the-puck',
    'stick-and-puck.2-stickhandling',
    'stick-and-puck.3-passing-and-receiving',
    'stick-and-puck.4-fitting-the-stick',
    'stick-and-puck.5-seminar-measuring-hands',
    'stick-and-puck.6-lab-a-pass',
  ],
  examTaskIds: [
    'stick-and-puck.puck-grams',
    'stick-and-puck.four-patterns',
    'stick-and-puck.u13-items',
    'stick-and-puck.pass-time',
    'stick-and-puck.contact-difference',
    'stick-and-puck.sensor-class',
    'stick-and-puck.stick-rules',
    'stick-and-puck.heavy-puck',
    'stick-and-puck.explain-receivable',
    'stick-and-puck.measure-critique',
    'stick-and-puck.test-design',
  ],
  research: {
    question: 'What makes a pass receivable?',
    brief: 'No study in the Library measured passing or receiving. Using the pass model of the Biomechanics Lab and the time-to-intercept reasoning of the Tactical Lab, state a hypothesis about pass speed, distance and placement. Then design the first study: who passes and receives, which instruments (video, tracking, sensors in the gloves), which outcome counts as a successful reception, and how many passes are needed to see a difference.',
  },
  crossLinks: ['shooting-mechanics', 'equipment-and-materials', 'biomechanics-of-movement', 'principles-of-play'],
};
