import type { Task } from '../../schema.ts';
import { CLASS_CHOICES, classChoice } from '../../classes.ts';

/**
 * SSP 201 — tasks. Eighteen recall items ported from the sibling build's PHY 101 (answers recomputed with the
 * laboratory's engines, wording checked against the Library's records) and six pieces of written or applied work.
 */
const C = 'biomechanics-of-movement';
const TF = ['True', 'False'];

export const tasks: Task[] = [
  /* ---------- recall ---------- */
  {
    id: `${C}.glide-distance`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['ice-friction'], sources: ['federolf-2008-ice-friction-flared-blades'],
    prompt: 'A skater stops striding at 8.0 m/s and glides on level ice. Assume a constant friction coefficient of 0.0071, g = 9.81 m/s² and no air resistance. How far does the glide last, in metres?',
    numeric: { value: 459, tolerance: 5, unit: 'm' },
    explanation: 'd = v₀²/(2·μ·g) = 64/(2 × 0.0071 × 9.81) = 459 m, more than seven rink lengths. The mass does not enter. The answer is true of the model only: it ignores air resistance and applies a sled measurement made at 1.8 m/s to a much faster body.',
  },
  {
    id: `${C}.pressure-fails`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['pressure-melting'], sources: ['rosenberg-2005-why-is-ice-slippery'],
    prompt: 'Why does pressure melting fail as an explanation of skating on hockey ice, on the figures the review reports?',
    choices: [
      'Because pressure raises the melting point of ice rather than lowering it.',
      'Because the pressure under a blade lowers the melting point only to about −3.5 °C, while hockey ice is kept near −9 °C.',
      'Because a skate blade exerts too little pressure to have any effect on ice.',
      'Because melt-water would freeze again before the blade had passed.',
    ],
    answer: 1,
    explanation: 'The review reports Joly’s 466 atmospheres and −3.5 °C, and gives −9 °C as the optimum for hockey: the ice is 5.5 °C too cold to melt by pressure. Pressure does lower the melting point and the pressure under a blade is large; the effect is simply too small. Nothing in the record supports the refreezing argument.',
  },
  {
    id: `${C}.sled-conditions`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['ice-friction'], sources: ['federolf-2008-ice-friction-flared-blades'],
    prompt: 'The friction coefficient 0.0071 for a standard hockey-skate blade was measured under particular conditions. Which of these belong to that measurement? Select all that apply.',
    choices: [
      'An aluminium sled carrying three blades, with no skater.',
      'An initial speed of 1.8 m/s.',
      'Professional players skating at game speed.',
      'A load of 53 kg on each blade.',
      'A puck sliding on the ice.',
    ],
    answer: 0, answers: [0, 1, 3],
    explanation: 'The coefficient came from the deceleration of a sled on three blades, started at 1.8 m/s with 53 kg per blade. No skater and no game speed were involved, and it is a blade measurement: no friction coefficient for a puck on ice is verified. A number is only as general as the conditions under which it was obtained.',
  },
  {
    id: `${C}.glide-mass`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['ice-friction'],
    prompt: 'True or false: in the constant-friction glide model, a 100 kg skater and a 60 kg skater who begin gliding at the same speed stop after the same distance.',
    choices: TF, answer: 0,
    explanation: 'True. Friction μ·m·g and inertia m both scale with mass, so the deceleration is μ·g for everyone and d = v₀²/(2·μ·g) contains no mass. The hockey-blade study found the coefficient falling somewhat with load, so the model’s constant μ is itself only an approximation.',
  },
  {
    id: `${C}.heating-class`, format: 'evidence-classification', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['pressure-melting', 'evidence-classes'],
    prompt: 'Which evidence class does this statement belong to? “Heat from friction cannot explain why ice is slippery to someone standing still, because friction produces heat only once something is sliding.”',
    choices: CLASS_CHOICES, answer: classChoice('I'),
    explanation: 'It is an argument from the logic of the mechanism, offered by the course, not a result quoted from a study (E) or computed from a model (M). It may well be right; its class says how it is known, not whether it is true.',
  },
  {
    id: `${C}.meta-analysis-speed`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['skating-speed', 'sample-and-population'], sources: ['stastny-2023-sprint-reference-values'],
    prompt: 'A meta-analysis reports a highest forward sprint speed of 8.1 m/s across its pooled studies. What is the most accurate description of that figure?',
    choices: [
      'The top speed of National Hockey League players in games.',
      'A reference value pooled over 60 studies of straight sprint tests, with players aged 11 to 37 at mixed levels.',
      'The speed at which blade friction is lowest.',
      'The average speed of skaters over a whole game.',
    ],
    answer: 1,
    explanation: 'The review pooled 60 studies of straight sprints over 4 to 48 m, mixing ages 11 to 37 and playing levels (female data too few to analyse): a reference value across studies, not a professional maximum and not a game speed. The single study of high-calibre men found a higher peak, 8.96 m/s, which shows how much the population matters.',
  },
  {
    id: `${C}.flight-time`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['puck-flight', 'reaction-budget'],
    prompt: 'A puck leaves the blade at 30 m/s and travels 12 m to the goal line. Ignoring air resistance, how long is it in flight, in seconds?',
    numeric: { value: 0.4, tolerance: 0.01, unit: 's' },
    explanation: 't = x/v = 12/30 = 0.40 s. With an assumed reaction time of 231 ms, 169 ms would remain for movement. Drag would lengthen the flight by a few per cent at most for any coefficient in the range the lecture tried.',
  },
  {
    id: `${C}.drag-length`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['drag'],
    prompt: 'Under quadratic drag the speed of a puck decays as v(x) = v₀·e^(−x/ℓ), with ℓ = 2m/(ρ·C_d·A). Why does drag matter little over 10 m for every drag coefficient the lecture tried?',
    choices: [
      'Because the puck travels too fast for the air to act on it.',
      'Because the drag length ℓ, over a hundred metres in each case, is much longer than the shot, so e^(−x/ℓ) stays close to 1.',
      'Because drag acts only on the vertical motion of the puck.',
      'Because the drag coefficient of a puck has been measured and found to be nearly zero.',
    ],
    answer: 1,
    explanation: 'A dense object with a small frontal area has a long drag length: 117 m even for the largest assumed coefficient, so over 10 m the puck keeps more than 91 % of its speed. Faster pucks feel more drag force but lose the same fraction of speed per metre. And no drag coefficient for a puck is verified at all: the conclusion rests on trying a range.',
  },
  {
    id: `${C}.drag-class`, format: 'evidence-classification', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['drag', 'evidence-classes'],
    prompt: 'Which evidence class does this statement belong to? “With a drag coefficient of 0.6, a puck flying rim first keeps 95.8 % of its speed over 10 m.”',
    choices: CLASS_CHOICES, answer: classChoice('M'),
    explanation: 'It is the output of a model — quadratic drag, an assumed coefficient, an assumed air density, a rule-book puck. It is not E: nobody measured that loss, and the coefficient itself has no verified value. Recognising an assumed input inside a precise-looking number is the point of the exercise.',
  },
  {
    id: `${C}.drop-25`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['puck-flight'],
    prompt: 'A puck is launched with a horizontal speed of 25 m/s toward a goal line 10 m away. Ignoring the air and taking g = 9.81 m/s², how far below its straight launch line has it fallen when it arrives, in metres?',
    numeric: { value: 0.785, tolerance: 0.02, unit: 'm' },
    explanation: 'The flight lasts 10/25 = 0.40 s and the drop is ½·g·t² = 0.5 × 9.81 × 0.16 = 0.785 m, almost two thirds of the 1.22 m height of the goal. Gravity’s effect on where the puck arrives is far larger than drag’s effect on when.',
  },
  {
    id: `${C}.no-verified-value`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['shot-speed', 'drag', 'reaction-budget'],
    prompt: 'For which of these quantities does the Library hold NO verified value? Select all that apply.',
    choices: [
      'The drag coefficient of a puck.',
      'The speed of shots in National Hockey League games.',
      'The mean slap-shot speed of ten male college players in a laboratory.',
      'The reaction time of goaltenders.',
      'The mean simple visual reaction time of a community sample of adults.',
    ],
    answer: 0, answers: [0, 1, 3],
    explanation: 'The laboratory slap-shot speed (30.0 m/s, SD 2.6, ten players) and the community reaction time (231 ms, 1,469 adults) are verified, each for its own population. The drag coefficient, game shot speeds and goaltender reaction times are not: they enter the course and the laboratory only as adjustable assumptions.',
  },
  {
    id: `${C}.reaction-population`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['reaction-budget', 'sample-and-population'], sources: ['woods-2015-simple-reaction-time'],
    prompt: 'True or false: the 231 ms reaction time used in the lecture was measured on ice hockey goaltenders responding to shots.',
    choices: TF, answer: 1,
    explanation: 'False. It is the mean simple visual reaction time of 1,469 community adults aged 18 to 65, responding to one stimulus with a gaming-mouse button. It is a stand-in because no goaltender figure is verified, and a goaltender’s task — choosing among movements, with information available before release — is a different one.',
  },
  {
    id: `${C}.lean-circle`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['lean-angle', 'centripetal-force'], rules: ['nhl.faceoff.circle.radius'],
    prompt: 'A skater follows a face-off circle (radius 15 ft = 4.572 m) at a steady 6.0 m/s. Taking g = 9.81 m/s², what is the lean angle from the vertical, in degrees?',
    numeric: { value: 38.8, tolerance: 0.5, unit: '°' },
    explanation: 'tan θ = v²/(r·g) = 36/(4.572 × 9.81) = 0.803, so θ = 38.8°. The same ratio is the sideways force as a fraction of body weight: the ice must push toward the centre with 0.80 of the skater’s weight.',
  },
  {
    id: `${C}.double-speed`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['centripetal-force', 'lean-angle'],
    prompt: 'A skater takes the same circle at twice the speed. What happens to the sideways force the ice must supply, and to the lean?',
    choices: [
      'The force doubles and the lean angle doubles.',
      'The force quadruples; tan θ quadruples, so the angle increases, but by less than a factor of four.',
      'The force is unchanged, because the radius is unchanged.',
      'The force quadruples for a heavier skater but only doubles for a lighter one.',
    ],
    answer: 1,
    explanation: 'The centripetal force is m·v²/r, so doubling v quadruples it, and tan θ = v²/(r·g) quadruples with it; the angle itself rises more slowly because it cannot pass 90°. Mass multiplies the force but cancels from the lean, and it changes nothing about the factor of four.',
  },
  {
    id: `${C}.contact-time`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['stick-flex', 'impulse', 'shot-speed'], sources: ['villasenor-2006-recoil-stick-slap-shot'],
    prompt: 'In the laboratory study of nine players’ slap shots, elite players’ pucks were faster although puck acceleration was essentially the same in both groups. What in the reported measurements accounts for the difference?',
    choices: [
      'The elite players used stiffer sticks.',
      'The elite players’ blades stayed in contact with the puck longer (38 ms against 27 ms), so a similar acceleration acted for more time.',
      'The elite players’ pucks were lighter.',
      'The elite players’ shots were measured closer to the puck.',
    ],
    answer: 1,
    explanation: 'Change of velocity is acceleration times the time it acts. The ratio of contact times (1.41) times the ratio of accelerations (1.03) is 1.45, close to the ratio of puck speeds (1.49). The abstract says nothing of stiffer sticks or lighter pucks, and the separate forty-player study found puck velocity unaffected by stick type.',
  },
  {
    id: `${C}.impulse-360`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['impulse'],
    prompt: 'Two skaters of 90 kg each approach along one line with a closing speed of 8.0 m/s, collide and leave together. What impulse does each receive, in N·s?',
    numeric: { value: 360, tolerance: 5, unit: 'N·s' },
    explanation: 'J = μ_r·(v₁ − v₂) with reduced mass μ_r = 90 × 90/180 = 45 kg, so J = 45 × 8.0 = 360 N·s, however the 8 m/s is divided between them. Over a contact of 0.10 s the mean force would be 3,600 N; over 0.05 s, twice that.',
  },
  {
    id: `${C}.effective-mass-class`, format: 'evidence-classification', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['impulse', 'evidence-classes'], sources: ['aguiar-2024-shoulder-check-stiffness'],
    prompt: 'Which evidence class does this statement belong to? “In laboratory shoulder checks by nine men’s ice hockey players, the effective mass taking part in the impact averaged 47 % of total body mass.”',
    choices: CLASS_CHOICES, answer: classChoice('E'),
    explanation: 'It is a finding of a published laboratory study with a stated sample. It is not M, because it was measured rather than derived, and not S, because it reports a quantity rather than an association. Its limits — nine players, a laboratory simulation — belong in the caveat, not in the class.',
  },
  {
    id: `${C}.foam`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['impulse'], sources: ['virani-2017-shoulder-pad-head-impact'],
    prompt: 'A layer of foam is added to a shoulder pad. In the impulse–momentum relation, what does it change in a check of given masses and closing speed?',
    choices: [
      'It reduces the impulse, because foam absorbs momentum.',
      'It lengthens the contact, so the same impulse is delivered by a smaller force.',
      'It reduces the closing speed before contact.',
      'It reduces the mass of the player who is struck.',
    ],
    answer: 1,
    explanation: 'The impulse is fixed by the masses, the closing speed and the restitution; momentum cannot be absorbed, only exchanged. Padding that compresses spreads the exchange over a longer time, and F = J/Δt falls. One laboratory study found peak linear head acceleration 25.0 % lower with 2 cm of added foam, consistent with this — though it measured the acceleration of a dummy’s head, not contact time.',
  },

  /* ---------- written and applied work ---------- */
  {
    id: `${C}.explain-edge`, format: 'conceptual-explanation', grading: 'rubric', kind: 'open', level: 2,
    concepts: ['ice-friction', 'centripetal-force', 'lean-angle'],
    minWords: 200,
    prompt: 'Explain, in about 250 words, why a skater can turn hard on a surface whose friction coefficient along the blade is under one per cent. Use the glide model, the lean formula and one measured number, and type each statement you rely on.',
    rubric: [
      { id: 'along', criterion: 'Friction along the blade', max: 2, full: 'States a measured coefficient with its conditions and what it implies for a glide (model).', partial: 'A coefficient without conditions.' },
      { id: 'across', criterion: 'The force a turn needs', max: 3, full: 'Derives or applies tan θ = v²/(r·g) and reads it as sideways force over weight; compares with μ to show sliding friction cannot hold a turn.', partial: 'Formula without the comparison.' },
      { id: 'typing', criterion: 'Evidence typed', max: 2, full: 'Separates E (coefficients), M (glide, lean) and I (the edge as the source of force), and says the holding force is unverified.', partial: 'Some typing, or the interpretation presented as a measurement.' },
    ],
    examinerNotes: 'federolf-2008-ice-friction-flared-blades: 0.0071 (s = 0.0005), sled, 1.8 m/s, 53 kg per blade, abstract. dekoning-1992-ice-friction-speed-skating: 0.0046 straights, 0.0059 curves, abstract, sample not stated. Lean on a 15 ft circle at 6 m/s: 38.8°, sideways force 0.80 of weight, about 113 times μ = 0.0071. No sideways holding force of a hockey blade is verified.',
  },
  {
    id: `${C}.seminar-position`, format: 'conceptual-explanation', grading: 'rubric', kind: 'open', level: 2,
    concepts: ['pressure-melting', 'stick-flex', 'shot-speed'],
    minWords: 250,
    prompt: 'Take one of the seminar’s two questions and argue a position in about 300–400 words. State the strongest objection from another position and answer it. Type every statement you rely on, and say what new measurement would change your mind.',
    rubric: [
      { id: 'position', criterion: 'A clear, defended position', max: 3, full: 'States a position precisely and argues it from the course’s formulas and sources.', partial: 'A position, loosely argued.' },
      { id: 'objection', criterion: 'Objection answered', max: 3, full: 'States the strongest competing position fairly and answers it on its merits.', partial: 'An objection named but not answered, or a straw man.' },
      { id: 'typing', criterion: 'Evidence typed within its limits', max: 3, full: 'Every claim typed; access levels respected (the review in full; Weber, de Koning, Villaseñor, Wu 2003 in abstract; the Wu thesis in full); the decisive measurement named.', partial: 'Typing present but inconsistent, or abstracts overstated.' },
    ],
    examinerNotes: 'rosenberg-2005-why-is-ice-slippery (full text): pressure melting fails at low temperature; each mechanism plays a role depending on temperature; −9 °C hockey optimum stated without source. weber-2018-molecular-insight-slipperiness-ice (abstract): Ea ≈ 11.5 kJ/mol, surface mobility. dekoning-1992 (abstract): authors read low friction as liquid-like surface. wu-2003 / wu-2002: velocity depended on skill and strength, not stick type (three shafts, 40 players). villasenor-2006 (abstract): contact 38 vs 27 ms, acceleration ≈ equal. Spring model: energy ½kx² at fixed x, F²/(2k) at fixed force.',
  },
  {
    id: `${C}.lab-report`, format: 'diagram-interpretation', grading: 'rubric', kind: 'open', level: 4, lab: 'lab-biomechanics',
    concepts: ['ice-friction', 'drag', 'lean-angle', 'stick-flex', 'impulse'],
    minWords: 250,
    prompt: 'Report the laboratory session: for each of the five models, the set-up (saved in the laboratory and named), the numbers you read, the formula that predicts them, and the unverified input on which the conclusion turns. Say for each whether the conclusion survived a tenfold change in that input.',
    rubric: [
      { id: 'reproduce', criterion: 'Results reproduced', max: 3, full: 'Glide 459 m, drag lengths 468/234/117 m, lean 38.8° and 43.8°, impulse 360 N·s reproduced with the formula that predicts each.', partial: 'Most reproduced, formulas missing.' },
      { id: 'unknown', criterion: 'The unknown named', max: 3, full: 'Names the unverified input of each model (μ for a puck, C_d, real turning radius and speed, k and x of the stick, closing speed and effective mass) and varies it.', partial: 'Unknowns named but not varied.' },
      { id: 'survival', criterion: 'Robustness judged', max: 2, full: 'Says which conclusions survive (drag small over 10 m; impulse fixed by masses and closing speed) and which do not (pass speed loss, stick contribution).', partial: 'Judgement without reasons.' },
      { id: 'honesty', criterion: 'Model status', max: 2, full: 'States that every number is model output (M) and names the premises.', partial: 'Model status mentioned without premises.' },
    ],
    examinerNotes: 'Expected values: μ for a glide ending within 60.96 m at 8 m/s ≈ 0.054 (7.5 × 0.0071); drag lengths 468/234/117 m for C_d 0.3/0.6/1.2 (163 g, ρ 1.2, edge-on 19.4 cm²); face-on area ×2.36; lean 38.8° (6 m/s, 4.572 m), 43.8° (8.96 m/s, 8.534 m), IIHF 7.0–8.50 m gives 49.5°–43.9°; 45° on a 15 ft circle at 6.70 m/s; impulse 360 N·s, 230 N·s with one mass 42.3 kg. The laboratory’s Slide model is a puck model; a student who notes that the skater glide uses it with drag off should be credited.',
  },
  {
    id: `${C}.critique`, format: 'literature-critique', grading: 'rubric', kind: 'open', level: 5,
    concepts: ['ice-friction', 'shot-speed', 'impulse'],
    sources: ['federolf-2008-ice-friction-flared-blades', 'wu-2002-slap-wrist-shots-thesis', 'villasenor-2006-recoil-stick-slap-shot', 'aguiar-2024-shoulder-check-stiffness'],
    minWords: 300,
    prompt: 'The course rests its empirical statements about hockey on, among others, Federolf et al. 2008 (blade friction), Wu 2002 (shot speed), Villaseñor et al. 2006 (stick recoil) and Aguiar et al. 2024 (shoulder checks). For each, say what it measured, on whom or on what, and what it can and cannot support in a model of play. Then say which single new measurement would most improve the course’s models, and how you would make it.',
    rubric: [
      { id: 'accuracy', criterion: 'What each work measured', max: 4, full: 'Accurate object, sample and measure for all four, with access level (abstract or full text).', partial: 'Two or three described accurately.' },
      { id: 'limits', criterion: 'What each can and cannot support', max: 3, full: 'A sled not a skater, at 1.8 m/s (Federolf); stationary shots on artificial ice at a 3 m target (Wu); nine players, acceleration definition unstated (Villaseñor); laboratory checks, effective mass not to be mixed with headform mass (Aguiar).', partial: 'Limits stated generically.' },
      { id: 'proposal', criterion: 'The measurement proposed', max: 3, full: 'A specific, feasible measurement (e.g. a puck-on-ice friction coefficient from video, game shot speeds from tracking, a puck drag coefficient) with method and the model it would enter.', partial: 'A proposal without method or without its place in a model.' },
    ],
    examinerNotes: 'federolf-2008-ice-friction-flared-blades (abstract; sled with three blades, 1.8 m/s, 53 kg per blade; 0.0071; flared −13/−21/−22 %; μ falls with load). wu-2002-slap-wrist-shots-thesis (full text; 40 subjects aged 17–26; radar; polyethylene sheet; target about 3 m; male skilled slap 30.0 ± 2.6 m/s). villasenor-2006-recoil-stick-slap-shot (abstract; 4 elite, 5 recreational; contact 38 ± 9 vs 27 ± 5 ms; 63.8 vs 61.8 g; recoil at 59.8 % of contact). aguiar-2024-shoulder-check-stiffness (abstract; 9 men aged 19–26; effective mass 47 %; 12.8 kN/m, 377 N·s/m at 550 N).',
  },
  {
    id: `${C}.oral`, format: 'oral-examination', grading: 'rubric', kind: 'open', level: 2,
    concepts: ['pressure-melting', 'drag', 'puck-flight', 'impulse'],
    minWords: 150,
    prompt: 'Answer briefly, as if aloud: (1) Why does pressure melting fail at hockey temperatures? (2) Why does drag matter little over 10 m, and what is assumed? (3) Why does gravity matter more than drag for where a shot arrives? (4) What does padding change in a check, and what does it not change?',
    rubric: [
      { id: 'ice', criterion: 'Pressure melting', max: 2, full: '−3.5 °C against −9 °C ice, both as the review reports them.', partial: 'Says “not enough pressure” without numbers.' },
      { id: 'drag', criterion: 'Drag', max: 2, full: 'Drag length over a hundred metres for any assumed C_d from 0.3 to 1.2; no C_d is verified.', partial: 'Conclusion without the assumption.' },
      { id: 'gravity', criterion: 'Gravity', max: 2, full: 'Drop g·x²/(2v²): 0.55 m over 10 m at 30 m/s, nearly half the goal height.', partial: 'Formula or number, not both.' },
      { id: 'impulse', criterion: 'Impulse', max: 2, full: 'Padding lengthens the contact and lowers the mean force; the impulse is fixed by masses and closing speed.', partial: 'Says padding “absorbs” the hit.' },
    ],
    examinerNotes: 'See Lectures 1–3. rosenberg-2005 (full text) for −3.5 °C and −9 °C; drag table recomputed with the laboratory engine; virani-2017 (abstract): −25.0 % peak linear head acceleration with 2 cm foam.',
  },
  {
    id: `${C}.research-puck-friction`, format: 'research-assignment', grading: 'rubric', kind: 'open', level: 5,
    concepts: ['ice-friction', 'measurement-vs-model'],
    minWords: 400,
    prompt: 'Design and, if you can, pilot a measurement of the friction coefficient of a puck sliding on ice — the input the Library lacks. State the method (for example: film a puck released along a measured line from your own camera, mark its position frame by frame in the Video laboratory, and fit v² against distance), the conditions you will record (ice temperature, puck temperature, speed range), the uncertainty of each step, and a criterion fixed in advance for deciding whether μ is constant over the speeds tested. Your video stays on your device; only the annotations are kept.',
    rubric: [
      { id: 'method', criterion: 'Method', max: 3, full: 'A feasible, specified procedure with a fit that yields μ and its uncertainty.', partial: 'A procedure without the analysis.' },
      { id: 'conditions', criterion: 'Conditions and confounders', max: 3, full: 'Records temperature, speed range and surface state; names air drag and puck rotation as confounders and how they are bounded.', partial: 'Some conditions recorded.' },
      { id: 'criterion', criterion: 'Pre-registered criterion', max: 2, full: 'A decision rule stated before the data, e.g. on the residuals of a constant-deceleration fit.', partial: 'A criterion stated after the fact.' },
      { id: 'scope', criterion: 'Scope of the result', max: 2, full: 'Says what population of ice and pucks the result could describe, and that one rink is not hockey ice in general.', partial: 'Result generalised without comment.' },
    ],
    examinerNotes: 'Under constant friction v² = v₀² − 2·μ·g·d, so μ is the slope of v² against d divided by −2g. Drag adds a v² term (laboratory Slide model with drag on); a curved v²–d plot is evidence of it or of speed-dependent μ. de Koning 1992 found μ rising with speed for speed skates (abstract), so a constant μ is a hypothesis, not a premise.',
  },
];
