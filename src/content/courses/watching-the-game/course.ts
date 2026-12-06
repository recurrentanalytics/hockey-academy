import type { Course } from '../../schema.ts';

export const course: Course = {
  id: 'watching-the-game',
  code: 'GIA 110',
  title: 'Watching the Game: A Method of Observation',
  department: 'intelligence',
  phase: 1,
  status: 'open',
  description: 'A disciplined way of watching hockey for a student who does not play it: how to segment a game into situations, how to write down what was seen so that another observer could check it, and how to keep observation apart from interpretation. The method is taken from the literature of performance analysis and tried on real games with the Game Log and the Video Analysis Studio.',
  outcomes: [
    'Segment a passage of play into situations by zone, possession and strength on the ice.',
    'Define an event precisely enough that another observer could record it the same way.',
    'Separate what was observed from what was inferred in a written account of a shift.',
    'Check a count against a second observer and say what the disagreement shows.',
  ],
  prerequisites: ['positions-and-structure'],
  lessons: [
    'watching-the-game.1-situations',
    'watching-the-game.2-defining-events',
    'watching-the-game.3-second-observer',
    'watching-the-game.4-seminar-one-pair-of-eyes',
    'watching-the-game.5-lab-code-twice',
  ],
  examTaskIds: [
    'watching-the-game.segment',
    'watching-the-game.observed-or-inferred',
    'watching-the-game.lafontaine-caution',
    'watching-the-game.james-threshold',
    'watching-the-game.experts-look',
    'watching-the-game.definition-precise',
    'watching-the-game.hutchison-class',
    'watching-the-game.write-definition',
    'watching-the-game.shift-account',
    'watching-the-game.coded-twice',
  ],
  research: {
    question: 'Can two observers agree on what a zone entry is?',
    brief: 'Write an operational definition of a zone entry with its categories (carried, dumped, passed). Code the same period twice, a week apart, or with a second observer, in the Video Analysis Studio. Report the agreement event by event, the disagreements by kind, and how you would change the definition.',
  },
  crossLinks: ['your-first-game', 'positions-and-structure', 'first-statistics'],
};
