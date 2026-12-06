import type { Task } from '../../schema.ts';
import { CLASS_CHOICES, classChoice } from '../../classes.ts';

const C = 'skating-edges';

/** SKB 202 — eight recall items (automatic) and three pieces of written or applied work (rubric). */
export const tasks: Task[] = [
  {
    id: `${C}.hollow-reading`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['skate-edge', 'sample-and-population'], sources: ['morrison-2005-blade-hollow-oxygen-consumption'],
    prompt: 'Morrison and colleagues found no significant difference in oxygen consumption between three blade hollows. What does that show?',
    choices: [
      'Hollow does not matter for hockey players.',
      'For ten varsity women skating straight on a treadmill at three speeds, the hollow did not measurably change the cost of skating — nothing about grip, turns or stops.',
      'A shallow hollow is best for turning.',
      'Hollow matters only for men.',
    ],
    answer: 1,
    explanation: 'Read a result within its conditions: who (ten varsity women), what (straight skating on a treadmill), which measure (oxygen consumption and related). Grip in turns and stops was not measured.',
  },
  {
    id: `${C}.max-speed`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['lean-angle', 'centripetal-force'], rules: ['iihf.faceoff.circle.radius'],
    prompt: 'A skater can hold a lean of at most 45°. What is the fastest speed, in m/s to two decimals, at which they can follow an IIHF face-off circle (r = 4.50 m)? Use g = 9.81 m/s².',
    numeric: { value: 6.64, tolerance: 0.02, unit: 'm/s' },
    explanation: 'v_max = √(r·g·tan 45°) = √(4.50 × 9.81 × 1) ≈ 6.64 m/s. The 45° limit is an assumption; no lean limit for hockey players is measured.',
  },
  {
    id: `${C}.outside-skate`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['change-of-direction'], sources: ['fortier-2014-change-of-direction-skate-forces'],
    prompt: 'In Fortier and colleagues’ study of rapid 90° changes of direction, which skate applied more force?',
    choices: [
      'The inside skate, by far',
      'The outside skate, by far',
      'Both equally',
      'It depended on the skate model',
    ],
    answer: 1,
    explanation: 'The outside skate applied far more force than the inside skate; skate model and direction had no main effect. Eight players, force transducers on the blade holders.',
  },
  {
    id: `${C}.tip-force`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['base-of-support'],
    prompt: 'By the base-of-support model, what sideways push at the height of the centre of mass tips over an 80 kg player whose blades are 0.40 m apart and whose centre of mass is 1.0 m high and centred? Answer in newtons; g = 9.81 m/s².',
    numeric: { value: 157, tolerance: 1, unit: 'N' },
    explanation: 'F = m·g·(w/2)/h = 80 × 9.81 × 0.20 / 1.0 ≈ 157 N. A model of a rigid body on blades that do not slide; a real player can step, lean or give way.',
  },
  {
    id: `${C}.c-cut`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['skating-stride'], sources: ['wu-2020-forward-backward-skating-kinematics'],
    prompt: 'What did Wu and colleagues find when they compared forward skating with the backward C-cut at propulsion?',
    choices: [
      'The backward push extended hip, knee and ankle further.',
      'Forward skating showed greater hip, knee and ankle extension and more forward trunk lean; in the C-cut the foot stays on the ice and the leg is not fully extended.',
      'There was no difference at any phase.',
      'Backward skating was faster.',
    ],
    answer: 1,
    explanation: 'At weight acceptance the angles did not differ; at propulsion they did. Seven male collegiate players, 2D video.',
  },
  {
    id: `${C}.stop-distance`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['hockey-stop', 'measurement-vs-model'],
    prompt: 'By the braking model, how many metres does a skater need to stop from 8 m/s at an assumed constant deceleration of 5 m/s²?',
    numeric: { value: 6.4, tolerance: 0.05, unit: 'm' },
    explanation: 'd = v²/(2a) = 64/10 = 6.4 m. The deceleration is assumed: no measured value for a hockey stop was found.',
  },
  {
    id: `${C}.crossover-class`, format: 'evidence-classification', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['crossover', 'evidence-classes'],
    prompt: 'Which evidence class fits, given what the Library holds: “In a crossover most of the acceleration comes from the push of the inside leg under the body”?',
    choices: CLASS_CHOICES, answer: classChoice('H'),
    explanation: 'No study of crossover mechanics was found, so the statement is untested: a hypothesis (H). As a coaching cue it could also be called C; it is not E, because nothing was measured.',
  },
  {
    id: `${C}.balance-class`, format: 'evidence-classification', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['base-of-support', 'evidence-classes', 'correlation-and-causation'], sources: ['grabara-2024-balance-mobility-ice-speed-agility'],
    prompt: 'Which evidence class fits: “Young elite players with greater Y-Balance reach skated faster forwards and backwards (correlations about 0.26–0.39)”?',
    choices: CLASS_CHOICES, answer: classChoice('S'),
    explanation: 'A correlation across a sample: S. It does not show that training balance makes a player faster.',
  },
  {
    id: `${C}.explain-turn`, format: 'conceptual-explanation', grading: 'rubric', kind: 'open', level: 2,
    concepts: ['lean-angle', 'centripetal-force', 'skate-edge'],
    rules: ['iihf.faceoff.circle.radius'], sources: ['fortier-2014-change-of-direction-skate-forces'],
    minWords: 150,
    prompt: 'Explain to a new player, in 150–250 words, why they must lean into a turn, why they cannot take a face-off circle at full speed, and which skate does the work — saying which parts of your answer are physics, which are measured and which are coaching advice.',
    rubric: [
      { id: 'physics', criterion: 'The physics', max: 4, full: 'The ice must push sideways (m·v²/r) through the edge; the lean puts the resultant through the centre of mass; tan θ = v²/(r·g); speed limited by the greatest lean, v_max = √(r·g·tan θ_max), with a worked number.', partial: 'Lean explained without the speed limit.' },
      { id: 'measured', criterion: 'The measurement', max: 3, full: 'Fortier 2014: outside skate applied far more force in 90° changes of direction (eight players); its limits.', partial: 'States the outside skate works harder without source.' },
      { id: 'classes', criterion: 'Kinds of knowledge', max: 3, full: 'Separates model (M), measurement (E) and coaching cue (C), and says the greatest lean is not measured.', partial: 'Some separation.' },
    ],
    examinerNotes: 'Turn engine: tan θ = v²/(r·g); IIHF circle 4.50 m (Rule 1 Appendix); at 45° v_max ≈ 6.64 m/s. Fortier et al. 2014 (abstract): 8 players, blade-holder strain gauges, outside skate far more force, no main effect of skate model or direction. Do not reward any number for crossover or tight-turn forces: none is in the Library.',
  },
  {
    id: `${C}.what-we-know`, format: 'literature-critique', grading: 'rubric', kind: 'open', level: 3,
    concepts: ['skate-edge', 'sample-size', 'evidence-classes'],
    sources: ['fortier-2014-change-of-direction-skate-forces', 'wu-2020-forward-backward-skating-kinematics', 'pearsall-2001-foot-ankle-kinematics-isbs', 'grabara-2024-balance-mobility-ice-speed-agility'],
    minWords: 200,
    prompt: 'Write a 200–350-word review of what is measured about edge skills: for four studies, the sample, the setting and the result; then the skills for which nothing was found; and the one study you would fund first, with your reason.',
    rubric: [
      { id: 'studies', criterion: 'The studies', max: 4, full: 'Four studies with correct samples (8, 7, 3, 60), settings and results, and their limits (e.g. Pearsall a three-player method demonstration; Grabara correlations).', partial: 'Two or three studies correct.' },
      { id: 'gaps', criterion: 'The gaps', max: 3, full: 'Crossovers, tight turns, pivots and stopping forces named as not found in the Library’s searches, stated as “not found”, not “not existing”.', partial: 'Gaps named loosely.' },
      { id: 'priority', criterion: 'The priority', max: 3, full: 'A study with method, sample and outcome, and a reason tied to the game (frequency of the skill, risk, coaching use).', partial: 'A study named without method.' },
    ],
    examinerNotes: 'Samples: Fortier 2014 n = 8; Wu 2020 n = 7 male collegiate; Pearsall 2001 n = 3 varsity; Grabara 2024 n = 60 elite males 14–18; Novak 2019 n = 14; Robert 2021 n = 80 (clinical test). Not-found records: notfound-crossover-tight-turn-kinematics, notfound-hockey-stop-forces-pivot-transitions (Naud & Holt 1979/1980 cited but not looked up — a student who mentions them as a lead is right to).',
  },
  {
    id: `${C}.corner-report`, format: 'research-assignment', grading: 'rubric', kind: 'open', level: 4, lab: 'lab-biomechanics',
    concepts: ['lean-angle', 'hockey-stop', 'base-of-support', 'measurement-vs-model'],
    rules: ['iihf.rink.cornerRadius'],
    minWords: 150,
    prompt: 'Report the laboratory in 150–300 words: the lean and fastest speeds in the corner, the deceleration and lean needed to stop within 3 m, the two tipping forces, and a list of every assumption you made, marked by whether a measurement could replace it.',
    rubric: [
      { id: 'numbers', criterion: 'The numbers', max: 4, full: 'Correct model outputs: lean at 8 m/s on 8.5 m ≈ 37.5°; v_max ≈ 8.4 / 9.1 / 9.9 m/s at 40° / 45° / 50°; deceleration to stop from ≈ 9.1 m/s in 3 m ≈ 13.9 m/s² with lean ≈ 55°; tipping forces ≈ 218 N against ≈ 112 N.', partial: 'Two of the three pieces correct.' },
      { id: 'assumptions', criterion: 'Assumptions', max: 3, full: 'Lists greatest lean, constant deceleration, rigid body, no sliding, steady turn, and says which a measurement could replace.', partial: 'Some assumptions listed.' },
      { id: 'judgement', criterion: 'Judgement', max: 3, full: 'Notices that the required stop (about 1.4 g) is implausibly hard and draws a sensible conclusion (slow down before the corner, stop over a longer distance), marked as an inference from the model.', partial: 'Reports numbers without judging them.' },
    ],
    examinerNotes: 'Computed with g = 9.81: tan θ = 64/(8.5 × 9.81) = 0.768 → 37.5°; v_max = √(8.5 × 9.81 × tan θ): 40° → 8.38, 45° → 9.13, 50° → 9.98 m/s; a = v²/(2d) = 9.13²/6 ≈ 13.9 m/s², lean atan(13.9/9.81) ≈ 54.8°; F_tip = 80 × 9.81 × 0.25/0.9 ≈ 218 N vs 80 × 9.81 × 0.15/1.05 ≈ 112 N. Values near these are right. No measured deceleration exists in the Library to judge plausibility against; the judgement is by comparison with g.',
  },
];
