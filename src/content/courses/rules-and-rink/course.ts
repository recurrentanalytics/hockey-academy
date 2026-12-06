import type { Course } from '../../schema.ts';

export const course: Course = {
  id: 'rules-and-rink',
  code: 'HST 101',
  title: 'Rules and the Rink',
  department: 'studies',
  phase: 1,
  status: 'open',
  description: 'The sheet and the laws that govern movement on it, read from the NHL 2026-27 and IIHF 2026/27 rule books: dimensions, lines and zones; offside and icing; goals, face-offs, penalties and tied games. The course teaches the rules and, with them, how to read a rulebook: what the text states, what only a diagram shows, and what is merely repeated.',
  outcomes: [
    'Describe the rink of either code from its rule values, and say for each value whether it stands in rule text, on a diagram or follows by arithmetic.',
    'Rule on offside, delayed offside and icing situations, citing code and rule number.',
    'State what each class of penalty costs a team in manpower and how the two codes differ on ejections, fighting and the match penalty.',
    'Explain how a tied game is decided in each code and type of game, and compute standings points under both systems.',
    'Separate regulation and documented history from interpretation and hypothesis when arguing about what a rule is for.',
  ],
  prerequisites: [],
  lessons: [
    'rules-and-rink.1-the-sheet',
    'rules-and-rink.2-laws-of-flow',
    'rules-and-rink.3-seminar-contested-rules',
    'rules-and-rink.4-lab-entries-and-icing',
  ],
  examTaskIds: [
    'rules-and-rink.iihf-width',
    'rules-and-rink.blue-line-arithmetic',
    'rules-and-rink.offside-skates',
    'rules-and-rink.penalty-manpower',
    'rules-and-rink.iihf-points',
    'rules-and-rink.explain-offside',
    'rules-and-rink.icing-rulings',
    'rules-and-rink.reading-the-rulebook',
    'rules-and-rink.oral',
  ],
  research: {
    question: 'One game, two rulebooks: how does a difference between the NHL and IIHF codes change what teams do?',
    brief: 'Choose one family of differences (tied games and points, discipline, or the sheet), set out the two texts exactly, state one falsifiable hypothesis about behaviour and design the study that would test it. The Library holds the rule texts and very little evidence of effects; the paper’s work is the design, not a result.',
    taskId: 'rules-and-rink.research-two-codes',
  },
  crossLinks: ['positions-and-structure'],
};
