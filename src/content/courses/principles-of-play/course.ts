import type { Course } from '../../schema.ts';

export const course: Course = {
  id: 'principles-of-play',
  code: 'TAC 301',
  title: 'Principles of Play: Space, Time, Support, Numbers',
  department: 'tactics',
  phase: 3,
  status: 'open',
  description:
    'What every tactical system is made of. A player’s options are bounded by who can reach which ice first; the course turns that sentence into a transparent geometric model (time-to-intercept, space control, passing-lane margins) and uses it to examine what coaches teach about pressure, support and numbers. Conventions are taught as conventions, the model as a model, and the open questions as open.',
  outcomes: [
    'Derive time-to-intercept from reaction time, acceleration, top speed and reach, and state what the model leaves out.',
    'Read a space-control map and a passing-lane margin, and say what each does and does not show about real play.',
    'Explain pressure, gap control, angling, support, triangulation, width and depth as ways of taking or making time and space, separating coaching convention from model geometry.',
    'Analyse an odd-man rush as a geometry problem and relate zone entries to the off-side rule.',
    'Interpret the zone-entry figures of Tulsky et al. (2013) exactly, including why they are an association and not an experiment.',
    'Design a one-variable investigation in the Tactical Rink Laboratory and report it as model output.',
  ],
  prerequisites: ['rules-and-rink', 'positions-and-structure'],
  lessons: [
    'principles-of-play.1-space-time-support-numbers',
    'principles-of-play.2-contested-questions',
    'principles-of-play.3-laboratory',
  ],
  examTaskIds: [
    'principles-of-play.tti-standing-skater',
    'principles-of-play.model-ignores',
    'principles-of-play.offside-skates',
    'principles-of-play.rush-figure',
    'principles-of-play.tulsky-table',
    'principles-of-play.lane-margin',
    'principles-of-play.one-on-one-class',
    'principles-of-play.explain-tti',
    'principles-of-play.read-2on1',
    'principles-of-play.carry-or-dump',
  ],
  research: {
    question: 'What would it take to turn the Academy’s lane margin from an assumption-laden model into a validated predictor of pass completion?',
    brief:
      'The lane model has never been compared with real passes. Design the validation: which tracking and event data are needed, how the model’s parameters would be estimated rather than assumed, what the outcome variable is, what a fair baseline would be, and which results would make you abandon the model.',
    taskId: 'principles-of-play.model-validation',
  },
  crossLinks: ['first-statistics', 'hockey-knowledge'],
};
