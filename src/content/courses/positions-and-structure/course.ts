import type { Course } from '../../schema.ts';

export const course: Course = {
  id: 'positions-and-structure',
  code: 'GIA 101',
  title: 'Positions and Game Structure',
  department: 'intelligence',
  phase: 1,
  status: 'open',
  description: 'Who is on the ice, what each is answerable for, and how a game is organised in time: positions and their duties by zone, lines and shifts with the measurements that actually exist, strength states, the cycle of possession and transition, the geography of the attacking zone, and a first method of structured observation.',
  outcomes: [
    'Distinguish what the rules fix about a team (skaters, goalkeepers, changes) from what coaching convention adds (positions, lines, duties).',
    'Explain the conventional responsibilities of each position in each zone and the reasoning behind them.',
    'Report published shift and time-on-ice measurements with their definitions and samples, and refuse comparisons the definitions do not allow.',
    'Derive the strength state of a game from a sequence of penalties, citing the rules.',
    'Build a legal line change on the rink and log a line’s shifts from a broadcast with a stated protocol.',
  ],
  prerequisites: ['rules-and-rink'],
  lessons: [
    'positions-and-structure.1-positions-and-structure',
    'positions-and-structure.2-seminar-roles',
    'positions-and-structure.3-lab-faceoff-and-change',
  ],
  examTaskIds: [
    'positions-and-structure.rule-or-convention',
    'positions-and-structure.roster-rule',
    'positions-and-structure.zone-geography',
    'positions-and-structure.shift-definitions',
    'positions-and-structure.legal-change',
    'positions-and-structure.explain-roles',
    'positions-and-structure.strength-ledger',
    'positions-and-structure.critique-shift-sources',
  ],
  research: {
    question: 'How long is a shift — and can positions be recovered from behaviour alone?',
    brief: 'Begin with the critique of the Library’s shift-length sources. Then extend your observation logs over several periods: with one definition of a shift, do centres, wingers and defencemen differ in length of shift, in where their shifts start and in how they end? State in advance what difference you would count as real, given how few shifts you can log.',
    taskId: 'positions-and-structure.critique-shift-sources',
  },
  crossLinks: ['rules-and-rink'],
};
