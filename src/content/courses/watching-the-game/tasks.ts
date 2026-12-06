import type { Task } from '../../schema.ts';
import { CLASS_CHOICES, classChoice } from '../../classes.ts';

const C = 'watching-the-game';

/** GIA 110 — seven recall items (automatic) and three pieces of written or applied work (rubric). */
export const tasks: Task[] = [
  {
    id: `${C}.experts-look`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['systematic-observation'], sources: ['williams-1994-visual-search'],
    prompt: 'In Williams, Davids and Burwitz’s film study of soccer players anticipating passes, what did the experienced players look at more than the inexperienced?',
    choices: ['The ball', 'The passer', 'The positions and movements of other players', 'The goalkeeper'],
    answer: 2,
    explanation: 'Inexperienced players fixated more on the ball and the passer; experienced players fixated on peripheral aspects “such as the positions and movements of other players”, with more and shorter fixations. The study is of soccer, not hockey.',
  },
  {
    id: `${C}.lafontaine-caution`, format: 'statistical-interpretation', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['systematic-observation', 'strength-state', 'rate-statistics'], sources: ['lafontaine-1998-time-motion-ice-hockey'],
    prompt: 'Lafontaine et al. found that play condition (even strength, power play, penalty kill) had the largest effect on how often skills occurred. Why did the authors themselves warn against reading this as an effect of the condition?',
    choices: [
      'Because the cameras missed some players.',
      'Because the time spent in each condition was not recorded, so more occurrences may only mean more time.',
      'Because junior and university players are not professionals.',
      'Because the coding system was never published.',
    ],
    answer: 1,
    explanation: '“The time spent in each of the conditions was not tabulated”: without it the counts cannot be turned into rates. The authors recommend recording time as well.',
  },
  {
    id: `${C}.segment`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['zones', 'possession', 'strength-state', 'systematic-observation'],
    prompt: 'Which three questions does the lecture use to cut a game into situations before counting anything?',
    choices: [
      'Who is winning, who is tired, who is the better team',
      'Which zone the puck is in, who has possession, what the strength on the ice is',
      'Which period it is, how much time is left, what the score is',
      'Who shot last, who passed last, who hit last',
    ],
    answer: 1,
    explanation: 'Zone, possession and strength. The others matter later, but they are context, not the situation in which an event happens.',
  },
  {
    id: `${C}.observed-or-inferred`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['observation-and-inference'],
    prompt: 'Which of these statements are observations rather than inferences? Select all that apply.',
    choices: [
      'The left defenceman stepped up at the blue line.',
      'He was too aggressive.',
      'The attacker went past him on the outside and shot from the right circle.',
      'The coach must have told him to pinch.',
      'Play stopped for icing at 12:40 of the second period.',
    ],
    answer: 0, answers: [0, 2, 4],
    explanation: 'Stepping up, going past on the outside, a shot from the circle and an icing at a time can be checked against the film. “Too aggressive” and what the coach said are conclusions about judgement and intent.',
  },
  {
    id: `${C}.definition-precise`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['operational-definition', 'inter-observer-reliability'], sources: ['odonoghue-2007-reliability-issues'],
    prompt: 'According to O’Donoghue (2007), what does a precise operational definition guarantee?',
    choices: ['Good reliability', 'Objectivity, if one observer agrees with himself', 'Nothing by itself: reliability has to be tested', 'A kappa of at least 0.6'],
    answer: 2,
    explanation: 'Precise definitions “do not guarantee good reliability”, and intra-operator agreement cannot show a system to be objective. Only a test of agreement shows whether observers apply the definition the same way.',
  },
  {
    id: `${C}.james-threshold`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['inter-observer-reliability'], sources: ['james-2007-reliability-categorical'],
    prompt: 'What value of Yule’s Q do James, Taylor and Stanley (2007) recommend as acceptable for an analyst coding categorical events against a gold standard?',
    numeric: { value: 0.95, tolerance: 0.001 },
    explanation: '“A value of 0.95 or above should be deemed an acceptable value”. It is one research group’s recommendation for one statistic, not a universal standard.',
  },
  {
    id: `${C}.hutchison-class`, format: 'evidence-classification', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['inter-observer-reliability', 'evidence-classes'], sources: ['hutchison-2014-heads-up-checklist'],
    prompt: 'Which evidence class fits: “When two untrained and two expert raters coded 25 NHL concussion videos, 8 of 15 factors reached kappa ≥ 0.6 for the untrained raters and 11 of 15 for the experts”?',
    choices: CLASS_CHOICES, answer: classChoice('E'),
    explanation: 'A measured result from a peer-reviewed study, read in its abstract: E. It is not S (no association across a population of games is estimated) and not K (no causal mechanism is claimed).',
  },
  {
    id: `${C}.write-definition`, format: 'conceptual-explanation', grading: 'rubric', kind: 'open', level: 2,
    concepts: ['operational-definition', 'zone-entry', 'observation-and-inference'],
    sources: ['odonoghue-2007-reliability-issues', 'hughes-2002-performance-indicators'],
    minWords: 150,
    prompt: 'Write an operational definition of a zone entry with three categories (carried, dumped, passed), in 150–250 words, precise enough for a second observer. Then name the two situations in which you expect observers to disagree, and how your definition decides them.',
    rubric: [
      { id: 'definition', criterion: 'The definition', max: 4, full: 'States when an entry happens (the puck crosses the attacking blue line into the zone with an attacker’s involvement), what counts as each category, and what is recorded with it (time, team, player if known).', partial: 'Categories named but the moment of entry left vague.' },
      { id: 'edges', criterion: 'Edge cases', max: 4, full: 'Names realistic disagreements (e.g. a chip past a defender then recovered: carried or dumped? a pass at the line received inside: passed or carried?) and decides them in the text.', partial: 'Names edge cases without deciding them.' },
      { id: 'observation', criterion: 'Observation only', max: 2, full: 'The definition uses only what can be seen; no judgement of quality or intent.', partial: 'One judgement slips in.' },
    ],
    examinerNotes: 'The Academy holds Tulsky 2013 (zone entries) in the Library and the zone-entry concept; any sound operational definition is accepted. Reward precision and decided edge cases. O’Donoghue 2007 (abstract): precise definitions “do not guarantee good reliability”; Hughes & Bartlett 2002: indicators need comparison. Do not reward claims about which entry type is better: that is not the question.',
  },
  {
    id: `${C}.shift-account`, format: 'video-analysis', grading: 'rubric', kind: 'open', level: 3,
    concepts: ['observation-and-inference', 'systematic-observation', 'strength-state'],
    minWords: 150,
    prompt: 'Watch one shift of one team in a game you can replay. Write an account of it in 150–250 words in two separate parts: first only what was observed (situations by zone, possession and strength, with times), then what you infer from it. Mark every sentence of the second part with how sure you are.',
    rubric: [
      { id: 'situations', criterion: 'Situations', max: 3, full: 'The shift is cut into situations by zone, possession and strength, each with a time.', partial: 'Some situations, no times.' },
      { id: 'separation', criterion: 'Observation and inference kept apart', max: 4, full: 'Part one contains nothing that cannot be checked on the film; part two contains the judgements, each marked for confidence.', partial: 'Mostly separated, with one or two judgements in part one.' },
      { id: 'checkable', criterion: 'Checkable', max: 3, full: 'Another observer with the same clip could verify every sentence of part one.', partial: 'Vague in places (“moved around”, “pressured”).' },
    ],
    examinerNotes: 'No answer key: the student chooses the clip. Grade the method. Check that part one uses only observable terms and that times are given; check that inferences are labelled. The concept observation-and-inference and the course’s first two lectures are the standard.',
  },
  {
    id: `${C}.coded-twice`, format: 'video-analysis', grading: 'rubric', kind: 'open', level: 4, lab: 'lab-video',
    concepts: ['video-coding', 'inter-observer-reliability', 'operational-definition'],
    sources: ['brewer-2002-systematic-observation', 'odonoghue-2007-reliability-issues', 'james-2007-reliability-categorical'],
    minWords: 200,
    prompt: 'Report the laboratory: your definition, the two codings of one period, the agreement event by event (how many events both found, how many only one found, how many were put in different categories), and what you would change in the definition. 200–350 words.',
    rubric: [
      { id: 'table', criterion: 'The comparison', max: 4, full: 'Events matched by time; counts of agreements, omissions on each side and category disagreements; percent agreement computed on matched events.', partial: 'Totals compared instead of events.' },
      { id: 'reading', criterion: 'Reading the disagreement', max: 3, full: 'Says which kind of disagreement dominates and what that shows about the definition or about attention.', partial: 'Reports without interpreting.' },
      { id: 'revision', criterion: 'A revised definition', max: 3, full: 'A concrete change aimed at the main source of disagreement, and how one would test it.', partial: 'A general resolve to be more careful.' },
    ],
    examinerNotes: 'Brewer & Jones 2002 (abstract): inter- and intra-observer checks are stages of building an instrument. O’Donoghue 2007 (abstract): some statistics look good even for unrelated observations; intra-observer agreement does not show objectivity. James et al. 2007 (abstract): compare against a gold standard; Yule’s Q ≥ 0.95 recommended for categorical data. Kappa is taught as a formula (class M); the Academy has not verified Landis & Koch’s verbal benchmarks, so do not reward citing them as established.',
  },
];
