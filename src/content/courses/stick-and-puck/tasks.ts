import type { Task } from '../../schema.ts';
import { CLASS_CHOICES, classChoice } from '../../classes.ts';

const C = 'stick-and-puck';

/** SKB 210 — eight recall items (automatic) and three pieces of written or applied work (rubric). */
export const tasks: Task[] = [
  {
    id: `${C}.puck-grams`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['puck'], rules: ['nhl.puck.weight', 'iihf.puck.weight'],
    prompt: 'The NHL allows a puck of up to 6 oz. How many grams is that, to one decimal? (1 oz = 28.35 g)',
    numeric: { value: 170.1, tolerance: 0.1, unit: 'g' },
    explanation: '6 × 28.35 = 170.1 g — the IIHF upper limit is 170 g. The lower limits match too: 5.5 oz ≈ 155.9 g against 156 g.',
  },
  {
    id: `${C}.four-patterns`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['stickhandling'], sources: ['lawrie-2014-stickhandling-kinematics-stick-inertia'],
    prompt: 'What did motion capture of 27 players stickhandling through a figure-eight find?',
    choices: [
      'All players used the same technique.',
      'Four patterns of puck movement instead of the two expected; varsity players were 18% faster without more errors.',
      'Recreational players were faster but lost the puck more often.',
      'A heavier stick made stickhandling clearly slower.',
    ],
    answer: 1,
    explanation: 'Four puck-displacement patterns; varsity 18% faster, no more errors, higher stick and puck speeds, the puck about 5 cm further forward. Changing the stick’s mass had a negligible effect.',
  },
  {
    id: `${C}.u13-items`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['guttman-scale'], sources: ['chmelir-2024-puck-control-standards-age-6-15'],
    prompt: 'On the Czech 17-item puck-control scale, how many items is the standard for under-13 players?',
    numeric: { value: 6, tolerance: 0, unit: 'items' },
    explanation: 'Six: 0 under 7, 2 under 9, 4 under 11, 6 under 13, 9 under 15. Because the items are ordered by difficulty, six means the six easiest.',
  },
  {
    id: `${C}.pass-time`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['time-to-intercept', 'measurement-vs-model'],
    prompt: 'In the model, a pass of 15 m at a nearly constant 10 m/s. How long does it take to arrive, in seconds?',
    numeric: { value: 1.5, tolerance: 0.05, unit: 's' },
    explanation: '15 ÷ 10 = 1.5 s. With a speed-skate blade’s friction as a stand-in the puck loses about 1% of its speed over 15 m, so the answer barely changes. The opponent’s question is whether a stick can reach the line within 1.5 s.',
  },
  {
    id: `${C}.contact-difference`, format: 'statistical-interpretation', grading: 'auto', kind: 'short', level: 1,
    concepts: ['one-timer', 'blade-contact-time'], sources: ['swaren-2019-one-timer-slap-shot-motion-capture'],
    prompt: 'Blade–puck contact lasted 0.020 s in slap shots and 0.015 s in one-timers. How many milliseconds shorter was the one-timer’s contact?',
    numeric: { value: 5, tolerance: 0.1, unit: 'ms' },
    explanation: '20 − 15 = 5 ms. Measured in two players: a first look, not a general result.',
  },
  {
    id: `${C}.sensor-class`, format: 'evidence-classification', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['evidence-classes'], sources: ['tremblay-2026-classify-passing-shooting-imu'],
    prompt: 'Which evidence class fits: “A neural network recognised passes, shots and other stick actions of 43 elite players from glove sensors with an average F1 score of 93.5%”?',
    choices: CLASS_CHOICES, answer: classChoice('E'),
    explanation: 'A finding of a study, with its sample and method: E. It shows that sensors can recognise a pass, not how a pass should be made.',
  },
  {
    id: `${C}.stick-rules`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['regulation-vs-convention'], rules: ['nhl.stick.maxLength', 'iihf.stick.maxLength', 'nhl.stick.bladeCurve', 'iihf.stick.bladeCurve'],
    prompt: 'Which property of a skater’s stick do both rulebooks limit?',
    choices: ['Its flex', 'Its lie', 'Its length and its blade curve', 'Its kick point'],
    answer: 2,
    explanation: 'Length (63 in / 1.63 m) and curve (¾ in / 1.9 cm). Flex, lie and kick point are left to the player — and no study in the Library tested lie or length for puckhandling.',
  },
  {
    id: `${C}.heavy-puck`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['shot-speed'], sources: ['novak-2022-heavy-puck-training'],
    prompt: 'Sixteen 13-year-olds trained with light (60 g) and heavy (260 g) pucks. What was found?',
    choices: [
      'Only the light puck improved accuracy.',
      'Varied-load training raised speed and accuracy; the heavy puck raised speed more, accuracy gains were similar.',
      'The heavy puck reduced shot speed.',
      'Neither puck changed anything.',
    ],
    answer: 1,
    explanation: 'Shot speed, accuracy and bottom-hand grip strength rose; heavy pucks were more effective for puck speed, while accuracy improved similarly. Sixteen boys, six weeks each.',
  },
  {
    id: `${C}.explain-receivable`, format: 'conceptual-explanation', grading: 'rubric', kind: 'open', level: 2,
    concepts: ['time-to-intercept', 'passing-lane', 'measurement-vs-model'],
    sources: ['radke-2021-passing-pressure', 'swaren-2019-one-timer-slap-shot-motion-capture'],
    minWords: 150,
    prompt: 'In 150–250 words: what makes a pass receivable? Use the pass model (speed, distance, time), the time to intercept, and the one-timer study, and mark clearly which parts are model, which measured, and which convention.',
    rubric: [
      { id: 'time', criterion: 'Time and speed', max: 4, full: 'Arrival time from distance and speed; a faster pass shortens the opponent’s window but is harder to receive (an untested idea, marked so); friction small over short passes.', partial: 'Speed or time alone.' },
      { id: 'evidence', criterion: 'Evidence classes', max: 4, full: 'Model (M), the one-timer contact times (E, n = 2), tracking metrics (E, two games), and coaching principles (C) kept apart; the missing biomechanics of receiving named.', partial: 'Classes mixed or not marked.' },
      { id: 'clarity', criterion: 'Clarity', max: 2, full: 'A coherent account a player could use.', partial: 'Fragments.' },
    ],
    examinerNotes: 'notfound-passing-receiving-biomechanics: no peer-reviewed study of the biomechanics of passing or receiving was found. Reward students who say so rather than invent a mechanism.',
  },
  {
    id: `${C}.measure-critique`, format: 'literature-critique', grading: 'rubric', kind: 'open', level: 3,
    concepts: ['guttman-scale', 'operational-definition', 'stickhandling'],
    sources: ['chmelir-2024-puck-control-standards-age-6-15', 'lawrie-2014-stickhandling-kinematics-stick-inertia', 'fait-2011-task-complexity-stickhandling-youth', 'tremblay-2026-classify-passing-shooting-imu'],
    minWords: 200,
    prompt: 'In 200–350 words: assess the Czech puck-control scale as a measure of “good hands”. What does it measure well, what might it miss given the stickhandling and dual-task studies, and how would you test whether it predicts play?',
    rubric: [
      { id: 'scale', criterion: 'The scale', max: 3, full: 'Ordered items, count score, age standards, the aim of replacing biased judgement; the abstract-only reading noted.', partial: 'Described without its logic.' },
      { id: 'limits', criterion: 'What it may miss', max: 4, full: 'Several valid techniques (four patterns), performance falling with added tasks, no opponent; so a test score may not transfer to games.', partial: 'One limit.' },
      { id: 'validity', criterion: 'Predictive test', max: 3, full: 'Correlate scores with a game measure (turnovers, successful passes from video or sensors) in a stated sample, or follow players over seasons.', partial: 'A vague call for validation.' },
    ],
    examinerNotes: 'Chmelíř 2024 read at abstract level only (the open PDF was not read). Lawrie 2014 thesis, Fait 2011 pilot (n = 8).',
  },
  {
    id: `${C}.test-design`, format: 'research-assignment', grading: 'rubric', kind: 'open', level: 4, lab: 'lab-biomechanics',
    concepts: ['time-to-intercept', 'guttman-scale', 'measurement-vs-model'],
    sources: ['chmelir-2024-puck-control-standards-age-6-15', 'swaren-2019-one-timer-slap-shot-motion-capture'],
    minWords: 200,
    prompt: 'Report in 200–350 words: your three modelled passes (speed, time) and what the tactics overlay said about them; then design a test of passing and receiving for players of one age group — items in order of difficulty, how each is scored, and how you would check it against games.',
    rubric: [
      { id: 'model', criterion: 'The model', max: 3, full: 'Three passes with arrival times and speeds; the stand-in friction named; a comparison with an opponent’s time to intercept.', partial: 'Numbers without interpretation.' },
      { id: 'test', criterion: 'The test', max: 4, full: 'At least five items ordered by difficulty (distance, speed, receiving on the backhand, under a time limit, with a passive opponent), each with a clear pass/fail rule.', partial: 'Items without scoring rules or order.' },
      { id: 'check', criterion: 'Validation', max: 3, full: 'How scores would be compared with game passing (video or sensors), sample size and age group stated.', partial: 'No validation step.' },
    ],
    examinerNotes: 'The pass model uses a speed-skate friction value (De Koning) as a stand-in; topic-puck-ice-friction-coefficient has no verified value. The design is the student’s; judge coherence, not novelty.',
  },
];
