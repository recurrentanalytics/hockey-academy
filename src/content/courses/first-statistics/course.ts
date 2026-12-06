import type { Course } from '../../schema.ts';

export const course: Course = {
  id: 'first-statistics',
  code: 'HAD 101',
  title: 'First Statistics',
  department: 'analytics',
  phase: 1,
  status: 'open',
  description:
    'What hockey counts and what the counts can bear. Goals, shots and shot attempts; Corsi and Fenwick exactly defined; shares, percentages and rates; plus-minus and its confounds; why percentages regress; what “expected goals” has meant; zone entries; and the pulled goaltender as a decision problem. Every real number comes with its source and sample; every worked example is labelled as constructed.',
  outcomes: [
    'Explain why goals, being rare, are a noisy record of play, using the Poisson model and saying what the cited tests of it did and did not establish.',
    'Compute shots on goal, Fenwick, Corsi, shares, percentages and per-60 rates from an event table.',
    'Attach to every number its minutes, strength state, score context, definition and question, and separate the described score effect from the causal claim.',
    'Explain what plus-minus confounds and why regression adjustments were proposed.',
    'Show from sample size why shooting percentage, save percentage and their sum regress towards the average.',
    'Describe accurately what a cited model did — its unit, inputs, test and assumptions — and refuse claims it does not support.',
    'Read a calibration plot and a decision model’s output as model results, not measurements.',
  ],
  prerequisites: ['hockey-knowledge'],
  lessons: [
    'first-statistics.1-counting-and-its-limits',
    'first-statistics.2-rates-and-context',
    'first-statistics.2-seminar-what-shots-measure',
    'first-statistics.3-lab-workbench',
  ],
  examTaskIds: [
    'first-statistics.blocked-shot',
    'first-statistics.event-count',
    'first-statistics.per60',
    'first-statistics.poisson-sd',
    'first-statistics.class-trailing-share',
    'first-statistics.macdonald-what',
    'first-statistics.entry-figure',
    'first-statistics.explain-plus-minus',
    'first-statistics.pdo-table',
    'first-statistics.lab-workbench',
    'first-statistics.critique-pulled-goalie',
  ],
  research: {
    question: 'In a league with known truth, which early-season statistic best predicts the rest of the season, and how does the answer depend on how much finishing and goaltending talent the league has?',
    brief:
      'Use the Analytics Workbench. Compare goal share, shot share, Fenwick share and Corsi share after 10, 20 and 40 games as predictors of points in the remaining games, over many seeds, first with the default talent spreads and then with the finishing and goaltending spreads raised and lowered. Report the comparison with its variation across seeds, as a model result (class M), and state what real data would be needed to ask the same question of a real league.',
  },
  crossLinks: ['hockey-knowledge'],
};
