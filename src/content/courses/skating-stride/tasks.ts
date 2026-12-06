import type { Task } from '../../schema.ts';
import { CLASS_CHOICES, classChoice } from '../../classes.ts';

const C = 'skating-stride';

/** SKB 201 — eight recall items (automatic) and three pieces of written or applied work (rubric). */
export const tasks: Task[] = [
  {
    id: `${C}.forward-share`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['push-off'],
    prompt: 'A skater pushes with the blade at 30° to the direction of travel. What percentage of the push drives the skater forwards, by the push-off model?',
    numeric: { value: 50, tolerance: 0.5, unit: '%' },
    explanation: 'sin 30° = 0.5: half the push is forwards, the other part (cos 30° ≈ 87% of the push’s size) acts sideways and is balanced by the next stride on the other side.',
  },
  {
    id: `${C}.why-sideways`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['push-off', 'ice-friction'], sources: ['dekoning-1992-ice-friction-speed-skating'],
    prompt: 'Why can a skater not push straight backwards, as a runner does?',
    choices: [
      'Because the skate boot does not allow the ankle to bend.',
      'Because a blade slides almost freely along its length, so the ice can push only at right angles to the blade.',
      'Because the rules forbid it.',
      'Because pushing backwards would be slower than gliding.',
    ],
    answer: 1,
    explanation: 'Along its length the blade meets a friction coefficient well under one per cent; across it the blade bites. A backward push along the blade would simply slide, so the blade is turned outwards and pushed sideways.',
  },
  {
    id: `${C}.rate-or-length`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['stride-rate-and-length'], sources: ['marino-1977-kinematics-skating-velocities'],
    prompt: 'In Marino’s 1977 film study, how did ten skaters skate faster?',
    choices: [
      'With longer strides at the same rate',
      'With a higher stride rate; stride length did not change significantly',
      'With both longer and more frequent strides, equally',
      'By gliding longer on two feet',
    ],
    answer: 1,
    explanation: 'Stride rate increased with speed; stride length showed no statistically significant change across the three speeds.',
  },
  {
    id: `${C}.double-support`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['support-phases'], sources: ['marino-1977-kinematics-skating-velocities'],
    prompt: 'As skating speed rose in Marino’s study, what happened to the time on one skate and on two?',
    choices: [
      'Both grew longer.',
      'Single support shortened; double support grew longer.',
      'Both shortened, double support proportionately more.',
      'Neither changed.',
    ],
    answer: 2,
    explanation: 'Both decreased significantly, but double support underwent proportionately greater changes.',
  },
  {
    id: `${C}.glide-share`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['skating-stride', 'systematic-observation'], sources: ['bracko-1998-skating-characteristics'],
    prompt: 'In Bracko and colleagues’ analysis of NHL forwards in games, what percentage of time was spent in a two-foot glide?',
    numeric: { value: 39.0, tolerance: 0.05, unit: '%' },
    explanation: '39.0%, the largest share of any characteristic, from twelve forwards. A game is not a sprint test: much of it is spent gliding and reading the play.',
  },
  {
    id: `${C}.average-speed`, format: 'statistical-interpretation', grading: 'auto', kind: 'short', level: 1,
    concepts: ['skating-start', 'skating-speed'], sources: ['topic-skating-acceleration-marino-1983'],
    prompt: 'Marino’s 69 skaters covered the first 6.0 m of a start in 1.95 s on average and were moving at 5.75 m/s at the 6-metre mark. What was their average speed over the 6 metres, in m/s, to two decimals?',
    numeric: { value: 3.08, tolerance: 0.01, unit: 'm/s' },
    explanation: '6.0 m ÷ 1.95 s = 3.08 m/s — little more than half the speed at the end of the distance, because the skater started from rest and was still accelerating hard.',
  },
  {
    id: `${C}.strength-class`, format: 'evidence-classification', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['correlation-and-causation', 'evidence-classes'], sources: ['budarick-2020-skating-sprints-run-to-glide'],
    prompt: 'Which evidence class fits: “Among high-calibre male and female players, peak skating speed was strongly correlated with peak leg strength (R² = 0.81)”?',
    choices: CLASS_CHOICES, answer: classChoice('S'),
    explanation: 'An association measured across a sample: S. It does not show that strength causes speed (that would be K, and would need different evidence).',
  },
  {
    id: `${C}.speed-compare`, format: 'statistical-interpretation', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['skating-speed', 'sample-and-population'], sources: ['topic-skating-top-speed-nhl-edge', 'budarick-2020-skating-sprints-run-to-glide'],
    prompt: 'NHL tracking recorded a burst of about 11.1 m/s; high-calibre men in a 30 m test reached a mean peak of 8.96 m/s. What is the best reading?',
    choices: [
      'NHL players are about 25% faster than the study’s players.',
      'The tracking system overestimates speed.',
      'The numbers measure different things — the single fastest burst in a league over seasons, often with a running start, against a sample mean from a standing start over 30 m — so they cannot be compared directly.',
      'The study must have measured women.',
    ],
    answer: 2,
    explanation: 'A maximum over thousands of shifts and a mean of a small sample over a fixed distance answer different questions. Ask what was measured, on whom and how before comparing.',
  },
  {
    id: `${C}.explain-push`, format: 'conceptual-explanation', grading: 'rubric', kind: 'open', level: 2,
    concepts: ['push-off', 'ice-friction', 'skating-stride'],
    sources: ['dekoning-1992-ice-friction-speed-skating'],
    minWords: 150,
    prompt: 'Explain to someone who has never skated, in 150–250 words and with one sketch described in words, why a skater pushes to the side, why the push is most effective in the first steps of a start, and what the push-off model leaves out.',
    rubric: [
      { id: 'mechanism', criterion: 'The mechanism', max: 4, full: 'Low friction along the blade, resistance across it, so the ice pushes at right angles to the blade; forward share F·sin α.', partial: 'Says the push goes sideways without why.' },
      { id: 'start', criterion: 'The start', max: 3, full: 'At low speed the blade can be turned far out (α near 90°), so almost all of the push is forwards; at speed the angle shrinks with tan α = leg speed ÷ glide speed.', partial: 'States the start is different without the angle.' },
      { id: 'limits', criterion: 'Limits of the model', max: 3, full: 'Names at least two omissions (edge angle, gliding-skate friction, air, boot, body motion) and says the model explains the direction of the push, not a skater’s speed.', partial: 'One omission named.' },
    ],
    examinerNotes: 'Mechanism and angle relation are the Biomechanics Lab’s skating model (class M; engine skate.ts, pushOff). Friction values from de Koning et al. 1992 (0.0046 straights, 0.0059 curves; speed skates). Accept any correct explanation; do not reward a measured claim about hockey push-off angles — the Library holds none.',
  },
  {
    id: `${C}.legs-or-technique`, format: 'literature-critique', grading: 'rubric', kind: 'open', level: 3,
    concepts: ['correlation-and-causation', 'sample-size', 'skating-stride'],
    sources: ['budarick-2020-skating-sprints-run-to-glide', 'renaud-2017-skate-starts-high-low-calibre', 'upjohn-2008-3d-kinematics-forward-skating'],
    minWords: 200,
    prompt: 'Compare three studies — Budarick 2020, Renaud 2017 and Upjohn 2008 — on the question what makes a skater fast. For each, in 200–350 words in all: what was measured, on how many people (or that the abstract does not say), under what conditions, and whether its result is a difference, an association or a causal claim. End with the study you would design next.',
    rubric: [
      { id: 'reading', criterion: 'Reading each study', max: 4, full: 'Correct measures, samples and conditions for all three, including what the abstracts do not state (Upjohn’s and Budarick’s group sizes; Upjohn on a treadmill).', partial: 'Two studies read correctly.' },
      { id: 'classes', criterion: 'Kind of result', max: 3, full: 'Budarick’s R² as an association; Renaud’s and Upjohn’s as group differences; no study read as showing cause.', partial: 'One result over-read.' },
      { id: 'design', criterion: 'The next study', max: 3, full: 'A design that could separate strength and technique (e.g. a training intervention on one of them with a control group), with its outcome measure.', partial: 'A larger sample of the same design.' },
    ],
    examinerNotes: 'Budarick et al. 2020 (abstract): high-calibre men vs women from a static start to maximal speed over 30 m; peak speed 8.96 ± 0.44 vs 8.02 ± 0.36 m/s; peak speed correlated with peak leg strength R² = 0.81; group sizes not in abstract. Renaud & Robbins et al. 2017: n = 7 high, 8 low calibre, hybrid-V starts, first four steps, ten-camera motion capture on ice; similar lower-body strength, high calibre faster with greater vertical CoM acceleration per step. Upjohn et al. 2008: skating treadmill, self-selected speed, low vs high calibre; similar stride rates, greater joint range and rate and longer stride in high calibre; no group sizes or angles in abstract.',
  },
  {
    id: `${C}.fit-report`, format: 'research-assignment', grading: 'rubric', kind: 'open', level: 4, lab: 'lab-biomechanics',
    concepts: ['skating-start', 'measurement-vs-model', 'skating-speed'],
    sources: ['topic-skating-sprint-buckeridge-2015'],
    minWords: 150,
    prompt: 'Report the laboratory in 150–300 words: your best v_max and τ for each group, the model’s three times beside the measured ones, which parameter differs more between the groups, and what the remaining error says about the model.',
    rubric: [
      { id: 'fit', criterion: 'The fit', max: 4, full: 'Parameters for both groups that reproduce the three times to within about 0.05 s, with the residuals shown.', partial: 'One group fitted, or no residuals.' },
      { id: 'comparison', criterion: 'Comparing the groups', max: 3, full: 'Notes that τ differs far more than v_max and links this to the start separating the groups, as the measured 10 m times suggest.', partial: 'Compares top speeds only.' },
      { id: 'model', criterion: 'What the model is', max: 3, full: 'Says the model is a two-parameter description, not a derivation from the stride, and names what its misfit might reflect (the stride’s uneven pushes, the timing method, a non-standing start).', partial: 'Treats the fitted values as measurements.' },
    ],
    examinerNotes: 'Least-squares fits computed for the Academy: high calibre v_max ≈ 8.55 m/s, τ ≈ 0.89 s (model 1.96 / 1.19 / 4.39 s against 1.93 / 1.14 / 4.42 s); low calibre v_max ≈ 8.17 m/s, τ ≈ 1.28 s (2.29 / 1.27 / 4.93 s against 2.26 / 1.23 / 4.95 s). Any pair close to these is right; the student’s search method may differ. The data are Buckeridge et al. 2015 (n = 9 + 9, 15 repetitions, light gates). The fitted values are model parameters, not measured speeds.',
  },
];
