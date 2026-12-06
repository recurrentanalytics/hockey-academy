import type { Course } from '../../schema.ts';

export const course: Course = {
  id: 'forechecking',
  code: 'TAC 302',
  title: 'Forechecking',
  department: 'tactics',
  phase: 3,
  status: 'open',
  description:
    'What a forecheck is for, who does what in it, and what each structure concedes. The 1-2-2 and the 2-1-2 are compared on stated dimensions and paired with the breakouts that answer them, using the lane model of TAC 301. The systems are coaching conventions — the 1-2-2 defined in federation texts, the 2-1-2 only named — and the course says which is which, argues their geometry openly and marks what nobody has measured.',
  outcomes: [
    'Place a system in Hockey Canada’s hierarchy of strategy, system and tactics; state the purposes of a forecheck and the roles F1, F2, F3 and of the defencemen behind them.',
    'Compare the 1-2-2 and the 2-1-2 on pressure, coverage of walls and middle, exposure and cost, giving the evidence class of each statement.',
    'Name the five breakout options and say which each structure concedes and denies, and why.',
    'Look at a forecheck in the Tactical Rink Laboratory, list its outlets with their model margins and say what it concedes.',
    'Report the zone-entry findings of Tulsky et al. (2013) exactly and say what they do and do not imply for the dump-in and the forecheck.',
    'Design a study that could test the effectiveness of a forecheck with real data, naming what must be tagged and the confounders.',
  ],
  prerequisites: ['principles-of-play'],
  lessons: [
    'forechecking.1-structures-and-answers',
    'forechecking.2-contested-questions',
    'forechecking.3-laboratory',
  ],
  examTaskIds: [
    'forechecking.strategy-level',
    'forechecking.two-one-two-class',
    'forechecking.pass-speed-margin',
    'forechecking.purpose',
    'forechecking.above-the-puck',
    'forechecking.breakout-names',
    'forechecking.counter-pairing',
    'forechecking.tulsky-supply',
    'forechecking.compare-structures',
    'forechecking.read-forecheck',
    'forechecking.seminar-oral',
  ],
  research: {
    question: 'How would one test, with real game data, whether one forecheck structure is more effective than another?',
    brief:
      'No record in the Research Library compares forecheck systems experimentally. Design the study that would: what counts as a forecheck and as its success, what must be tagged in every instance, which confounders (opponent, score, fatigue, personnel, how the puck got in) must be measured, and what analysis would support a causal reading.',
    taskId: 'forechecking.test-design',
  },
  crossLinks: ['first-statistics'],
};
