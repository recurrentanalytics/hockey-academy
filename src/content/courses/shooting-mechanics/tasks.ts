import type { Task } from '../../schema.ts';
import { CLASS_CHOICES, classChoice } from '../../classes.ts';

const C = 'shooting-mechanics';

/** SKB 211 — eight recall items (automatic) and three pieces of written or applied work (rubric). */
export const tasks: Task[] = [
  {
    id: `${C}.mph`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['shot-speed'], sources: ['topic-puck-speed-nhl-all-star-hardest-shot'],
    prompt: 'Zdeno Chara’s skills-contest record was 108.8 mph. What is that in m/s, to one decimal? (1 mph = 0.44704 m/s)',
    numeric: { value: 48.6, tolerance: 0.1, unit: 'm/s' },
    explanation: '108.8 × 0.44704 ≈ 48.6 m/s (175 km/h) — about 1.6 times the mean of Pearsall’s skilled varsity players, 30.0 m/s. A single contest shot into an open net against a laboratory mean.',
  },
  {
    id: `${C}.skill-or-stick`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['stick-flex', 'shot-speed'], sources: ['topic-puck-speed-pearsall-2001-isbs', 'wu-2003-slap-wrist-shots-stick-skill'],
    prompt: 'Two studies compared medium, stiff and composite sticks. What decided puck speed?',
    choices: [
      'The composite stick',
      'The stiff stick',
      'The player’s skill and strength; stick type made no significant difference',
      'Nothing measured made a difference',
    ],
    answer: 2,
    explanation: 'Pearsall et al. 2001 (20 men) and Wu et al. 2003 (20 men, 20 women): speed depended on skill level and strength, not on stick type. Pearsall: skilled 30.0 m/s against 23.3 m/s.',
  },
  {
    id: `${C}.contact-time`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['blade-contact-time'], sources: ['villasenor-2006-recoil-stick-slap-shot'],
    prompt: 'In Villaseñor and colleagues’ slap-shot study, how did the elite players differ from the recreational ones?',
    choices: [
      'Shorter blade–puck contact and greater puck acceleration',
      'Longer blade–puck contact and higher puck speed, with about the same puck acceleration',
      'No difference in speed',
      'They used stiffer sticks',
    ],
    answer: 1,
    explanation: '38 against 27 ms of contact, 120 against 80 km/h, similar acceleration; recoil timing was also greater for the elite players. Four elite and five recreational men.',
  },
  {
    id: `${C}.stored-energy`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['stick-flex'],
    prompt: 'In the spring model, a shaft of stiffness 10,000 N/m is bent by 5 cm. How many joules does it store?',
    numeric: { value: 12.5, tolerance: 0.05, unit: 'J' },
    explanation: '½ · 10,000 · 0.05² = 12.5 J. Both numbers are assumptions; no measured stiffness or bend of a hockey stick is in the Library. Doubling the bend quadruples the energy; doubling the stiffness only doubles it.',
  },
  {
    id: `${C}.flight-time`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['reaction-budget'],
    prompt: 'Ignoring air drag, how many seconds does a puck at 30 m/s take to travel 10 m? Two decimals.',
    numeric: { value: 0.33, tolerance: 0.005, unit: 's' },
    explanation: '10 ÷ 30 ≈ 0.33 s. Minus a reaction time of 231 ms, about 0.10 s remains for a goaltender to move.',
  },
  {
    id: `${C}.game-or-lab`, format: 'statistical-interpretation', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['shot-speed', 'sample-and-population'], sources: ['topic-puck-speed-nhl-edge-hardest-shot-2025', 'topic-puck-speed-pearsall-2001-isbs'],
    prompt: 'NHL tracking recorded a game shot of 106.0 mph (47.4 m/s); skilled varsity players averaged 30.0 m/s in a laboratory. Which reading is sound?',
    choices: [
      'NHL players shoot about 60% harder than varsity players.',
      'Laboratory radar guns underestimate speed.',
      'One is the single fastest of all tracked shots over four seasons, the other a mean of ten players’ stationary slap shots; they describe different things and cannot be compared as averages.',
      'Game shots are faster because the puck is moving.',
    ],
    answer: 2,
    explanation: 'A maximum over many thousands of shots and a small-sample mean answer different questions — the same lesson as the skating speeds in SKB 201.',
  },
  {
    id: `${C}.trunk-class`, format: 'evidence-classification', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['correlation-and-causation', 'evidence-classes'], sources: ['robbins-2021-trunk-rotation-wrist-shot-speed'],
    prompt: 'Which evidence class fits: “Players with greater peak trunk rotation away from the net shot faster wrist shots”?',
    choices: CLASS_CHOICES, answer: classChoice('S'),
    explanation: 'An association measured across players: S. That training rotation would make a shot faster is a causal claim (K) no study in the Library tested.',
  },
  {
    id: `${C}.habitual-flex`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['stick-flex'], sources: ['roczniok-2026-shaft-flex-snap-shot-accuracy'],
    prompt: 'In Roczniok and colleagues’ crossover study of 30 junior players, which shaft gave the fastest and most accurate snap shots?',
    choices: [
      'The shaft 15 units softer than usual',
      'The shaft 15 units stiffer than usual',
      'The player’s own habitual flex',
      'All three were the same',
    ],
    answer: 2,
    explanation: 'Speed and snap-shot accuracy were best with the habitual flex; the too-soft shaft cost more snap-shot speed than the too-stiff one.',
  },
  {
    id: `${C}.explain-flex`, format: 'conceptual-explanation', grading: 'rubric', kind: 'open', level: 2,
    concepts: ['stick-flex', 'shot-speed', 'shot-types'],
    sources: ['hannon-2011-stick-dynamic-strain-profile', 'worobets-2006-shaft-stiffness-puck-speed'],
    minWords: 150,
    prompt: 'Explain in 150–250 words what stick flex does in a shot: how the stick stores and returns energy, why the slap shot bends the shaft more than the wrist shot, and why the stick’s contribution to puck speed may be smaller than players think.',
    rubric: [
      { id: 'model', criterion: 'The model', max: 4, full: 'Spring: E = ½·k·x²; part η returned; bend matters as its square; the stick adds to the swing’s energy rather than replacing it, with a worked or qualitative example.', partial: 'Energy storage described without the swing.' },
      { id: 'measured', criterion: 'Measurements', max: 3, full: 'Hannon: more strain in slap than wrist shots, high- than low-calibre players, soft than stiff stick; Worobets: loading by the player as important as construction.', partial: 'One study used correctly.' },
      { id: 'limits', criterion: 'Limits', max: 3, full: 'States that k, x and η are not measured in the Library, so the model gives proportions; studies differ on whether stiffness changes speed.', partial: 'Limits mentioned in general.' },
    ],
    examinerNotes: 'Stick engine: v = √(v_swing² + η·k·x²/m). With k = 10,000 N/m, x = 0.05 m, η = 0.5, v_swing = 25 m/s and a 0.16 kg puck: about 26.5 m/s, ≈ 11% of the puck’s energy from the stick. All assumed. Hannon et al. 2011: 17 men, 5 gauge pairs, 10 kHz.',
  },
  {
    id: `${C}.flex-critique`, format: 'literature-critique', grading: 'rubric', kind: 'open', level: 3,
    concepts: ['stick-flex', 'sample-size', 'source-criticism'],
    sources: ['worobets-2006-shaft-stiffness-puck-speed', 'kays-2017-stick-stiffness-performance', 'gilenstam-2009-stick-stiffness-puck-weight-women', 'roczniok-2026-shaft-flex-snap-shot-accuracy', 'topic-puck-speed-pearsall-2001-isbs'],
    minWords: 200,
    prompt: 'Compare four studies of stick stiffness in 200–350 words: sample, shot type, how stiffness was varied and the result. Explain why they could disagree, and design the study that would settle the question for the slap shot.',
    rubric: [
      { id: 'reading', criterion: 'Reading the studies', max: 4, full: 'Correct samples and results for four (e.g. Worobets 5 elite men, wrist yes/slap no; Kays 6 amateurs + simulation, slap down/wrist up with stiffness; Gilenstam women, stiffness and puck weight confounded; Roczniok 30 juniors, habitual best; Pearsall 20 men, stick type no effect).', partial: 'Two or three correct.' },
      { id: 'reasons', criterion: 'Why they differ', max: 3, full: 'At least two plausible reasons: shot type, skill and loading, small samples, range of stiffness, stick type vs stiffness, confounded puck weight, familiarity.', partial: 'One reason.' },
      { id: 'design', criterion: 'The deciding study', max: 3, full: 'Crossover design, adequate sample, several stiffnesses blinded or matched in other properties, habituation period, slap-shot speed by radar or tracking.', partial: 'A larger sample of an existing design.' },
    ],
    examinerNotes: 'Gilenstam 2009: stiffness and puck weight changed together — a student who notes the confound gets full marks on reading. Kays 2017 includes finite-element simulation (optimal loading distance 24 cm). No study blinded the stick in the abstracts read.',
  },
  {
    id: `${C}.shot-report`, format: 'research-assignment', grading: 'rubric', kind: 'open', level: 4, lab: 'lab-biomechanics',
    concepts: ['stick-flex', 'reaction-budget', 'measurement-vs-model'],
    sources: ['topic-puck-speed-pearsall-2001-isbs', 'woods-2015-simple-reaction-time'],
    minWords: 150,
    prompt: 'Report the laboratory in 150–300 words: the stick parameters that reproduce the two measured speeds and which one you changed, the flight times and reaction budgets over 10 m, and what the model can and cannot tell a player or a goaltender.',
    rubric: [
      { id: 'fit', criterion: 'Reproducing the speeds', max: 4, full: 'Parameter sets that give 30.0 and 23.3 m/s, with the reasoning for the parameter changed (e.g. swing speed for skill, consistent with Pearsall’s finding that stick type did not matter).', partial: 'One speed reproduced.' },
      { id: 'flight', criterion: 'Flight and budget', max: 3, full: 'About 0.33 s and 0.43 s over 10 m; budgets about 0.10 s and 0.20 s with 231 ms.', partial: 'Flight times without budgets.' },
      { id: 'limits', criterion: 'What the model is', max: 3, full: 'Many parameter sets fit the same speed, so the fit does not identify the mechanism; reaction time is a general-population value; release and visibility not modelled.', partial: 'Treats the parameters as measured.' },
    ],
    examinerNotes: '10/30.0 = 0.333 s, 10/23.3 = 0.429 s; minus 0.231 s → 0.102 and 0.198 s. Any parameter set reproducing the speeds is acceptable; reward the recognition that the fit is not unique.',
  },
];
