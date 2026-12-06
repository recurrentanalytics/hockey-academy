import type { Course } from '../../schema.ts';

export const course: Course = {
  id: 'hockey-knowledge',
  code: 'HST 110',
  title: 'How Hockey Knowledge Is Established',
  department: 'studies',
  phase: 1,
  status: 'open',
  description:
    'The Academy’s epistemology. What kind of claim is being made — a rule, a documented fact, a study finding, a convention, an association, a mechanism, a reading, a guess or a model — and what each kind can bear. How to read a study: sample, selection, measurement, cause, chance and uncertainty, worked through the zone-entry study and the relative age effect. How the Academy verifies what it cites, what it has read of each source, and where its record stops.',
  outcomes: [
    'Assign any hockey statement to one of the nine evidence classes and say what would overturn it.',
    'State the sample and the population of a study and say what the sample licenses and what it does not.',
    'Recognise selection bias, and the step from association to cause, in an argument about players or tactics.',
    'Compute the chance variation of a win share or a percentage from its sample size and explain regression to the mean.',
    'Read a source record: edition, status and access level, and what may be reported from it; say whether a rule value stands in the text or only on a diagram.',
    'Tell a regulation from a coaching convention by asking who could overrule it.',
    'Explain how video coding turns play into data, and what operational definitions and agreement between observers do and do not guarantee.',
    'Separate what a simulation can show from what only a measurement can show, using shot share and goal share as the case.',
  ],
  prerequisites: [],
  lessons: [
    'hockey-knowledge.1-kinds-of-claim',
    'hockey-knowledge.2-reading-a-study',
    'hockey-knowledge.3-limits-of-the-record',
    'hockey-knowledge.2-seminar-what-counts',
    'hockey-knowledge.3-lab-known-truth',
  ],
  examTaskIds: [
    'hockey-knowledge.blue-line-sum',
    'hockey-knowledge.first-game-wording',
    'hockey-knowledge.class-of-model',
    'hockey-knowledge.coin-team-sd',
    'hockey-knowledge.break-even',
    'hockey-knowledge.class-carry-cause',
    'hockey-knowledge.access-level',
    'hockey-knowledge.classify-commentary',
    'hockey-knowledge.seminar-position',
    'hockey-knowledge.season-writeup',
    'hockey-knowledge.critique-tulsky',
  ],
  research: {
    question: 'How many games does a league table need before it says more about ability than about chance?',
    brief:
      'In the Analytics Workbench, treat the simulated league as an experiment with known truth. Choose a measure of agreement between standings and true talent, vary the number of games and the spread of talent, replicate over many seeds, and report the relationship with its uncertainty. State clearly that the result is a property of the model (class M) and list what a real league has that the model lacks.',
  },
  crossLinks: ['first-statistics'],
};
