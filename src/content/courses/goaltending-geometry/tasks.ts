import type { Task } from '../../schema.ts';
import { CLASS_CHOICES, classChoice } from '../../classes.ts';

/**
 * SKB 230 — tasks. Fifteen recall items (most ported from the sibling build's GOL 101, answers recomputed)
 * and six pieces of written or applied work (rubric).
 */
const C = 'goaltending-geometry';

export const tasks: Task[] = [
  /* ---------- recall ---------- */
  {
    id: `${C}.angle-8m`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['mouth-angle'], rules: ['nhl.goal.width'],
    prompt: 'A puck lies 8.0 m straight in front of the middle of the goal. Taking the goal mouth as 1.8288 m wide (6 ft), what mouth angle do the posts subtend at the puck, in degrees?',
    numeric: { value: 13.04, tolerance: 0.3, unit: '°' },
    explanation: 'Straight in front, ω = 2 arctan(W/2D) = 2 arctan(0.9144/8.0) = 2 × 6.52° = 13.04°. The quick estimate W/D = 0.2286 rad = 13.1° is almost as good at this distance, because the angle is small.',
  },
  {
    id: `${C}.foreshortening`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['mouth-angle'],
    prompt: 'A shooter stays 6 m from the middle of the goal but moves from straight in front to 60° off centre. Roughly what happens to the mouth angle, and why?',
    choices: [
      'It is unchanged, because the distance to the goal has not changed.',
      'It falls to about half, because the goal mouth is foreshortened by the factor cos φ.',
      'It falls to about a third, because the angle shrinks in proportion to 90° − φ.',
      'It falls to zero, because beyond 45° the near post hides the far post.',
    ],
    answer: 1,
    explanation: 'For D several times W, ω ≈ W cos φ / D, and cos 60° = 0.5: the exact values are 17.3° and 8.9°. Distance alone does not fix the angle; the decline goes with the cosine, not linearly in φ; and the posts line up only on the goal line itself.',
  },
  {
    id: `${C}.equal-angle-circle`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['mouth-angle'],
    prompt: 'On what curve do all puck positions with the same mouth angle lie?',
    choices: ['A circle centred on the middle of the goal line.', 'A straight line parallel to the goal line.', 'An arc of a circle that passes through both goal posts.', 'An ellipse with the two posts as its foci.'],
    answer: 2,
    explanation: 'Rearranging tan ω = W x / (x² + y² − W²/4) gives a circle of radius W/(2 sin ω) through both posts: the inscribed-angle theorem. A circle about the middle of the goal is a curve of equal distance, not equal angle; an ellipse with the posts as foci is a curve of equal summed distance to them.',
  },
  {
    id: `${C}.angle-class`, format: 'evidence-classification', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['mouth-angle', 'evidence-classes'], rules: ['nhl.goal.width'],
    prompt: 'Which evidence class does this statement belong to? “From 10 m straight in front, the two goal posts subtend an angle of 10.5° at the puck.”',
    choices: CLASS_CHOICES, answer: classChoice('M'),
    explanation: 'It is computed from a geometric model — point puck, point posts — and the rule-book width. Nobody measured it and no rule states it. The width of the goal is class R; the angle that follows from it is a constructed result, class M, exact under the model’s premises.',
  },
  {
    id: `${C}.shadow-width`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['central-projection', 'goaltender-depth'],
    prompt: 'A puck is 8.0 m straight in front of the goal. A flat block 0.90 m wide stands square to it at a depth of 1.5 m. How wide is its shadow on the goal line, in metres?',
    numeric: { value: 1.108, tolerance: 0.02, unit: 'm' },
    explanation: 'k = D/(D − g) = 8.0/6.5 = 1.231, so s = 1.231 × 0.90 m = 1.108 m. The shadow is wider than the block because the block is nearer the puck than the goal line is; it would cover 1.108/1.8288 = 61 % of the width.',
  },
  {
    id: `${C}.full-coverage-depth`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['net-coverage', 'goaltender-depth'],
    prompt: 'A block 1.00 m wide stands square to a puck 5.0 m straight in front of the goal (mouth 1.8288 m wide). At what depth, in metres, does its shadow first cover the whole width?',
    numeric: { value: 2.27, tolerance: 0.05, unit: 'm' },
    explanation: 'Set k·w = W: g* = D(1 − w/W) = 5.0 × (1 − 0.5468) = 2.27 m — beyond the 1.83 m crease arc. The required depth is proportional to the distance of the puck.',
  },
  {
    id: `${C}.coverage-class`, format: 'evidence-classification', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['net-coverage', 'evidence-classes'],
    prompt: 'Which evidence class does this statement belong to? “A goaltender one metre wide standing 1.5 m out covers 73 % of the net against a shot from 6 m straight in front.”',
    choices: CLASS_CHOICES, answer: classChoice('M'),
    explanation: 'The figure comes from central projection applied to an assumed flat block of an assumed width: true of the model. It would become scientific evidence (E) only if somebody measured what real goaltenders cover, and the Library holds no such measurement.',
  },
  {
    id: `${C}.shadow-area`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['central-projection', 'net-coverage'],
    prompt: 'With the puck on the ice, a goaltender’s depth is increased so that the scale factor rises from 1.0 to 1.5. By what factor does the area of the shadow on the goal plane grow, before it is cut off by the frame?',
    choices: ['1.5, because only the width is projected.', '2.25, because width and height are both multiplied by the scale factor.', '3.0, because the two dimensions add.', 'It depends on the width of the block.'],
    answer: 1,
    explanation: 'Central projection from a point scales every length in a plane parallel to the image plane by the same factor k, so area scales by k² = 2.25, whatever the block’s size. What the shadow covers of the mouth grows by less, because the part outside the posts and above the crossbar is wasted.',
  },
  {
    id: `${C}.near-post-gap`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['net-coverage', 'square-to-the-puck'],
    prompt: 'The puck is well off to one side. A block just wide enough to fill the mouth angle is centred on the line from the puck to the middle of the goal line. What does the model predict?',
    choices: [
      'The net is fully covered, because the block fills the mouth angle.',
      'A small gap remains at the far post, because the far post is farther away.',
      'A small gap remains at the near post, because the bisector of the mouth angle meets the goal line nearer the near post than the middle.',
      'Equal gaps remain at both posts.',
    ],
    answer: 2,
    explanation: 'By the angle-bisector theorem the bisector divides the goal line in the ratio of the puck’s distances to the posts, so it lands nearer the near post. A block centred on the line to the middle of the goal is shifted towards the far side of the wedge: it overshoots the far post and falls short of the near one — 0.07 m in the lecture’s example, the laboratory’s “short side”.',
  },
  {
    id: `${C}.square-turn`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['square-to-the-puck'],
    prompt: 'A flat block is turned 30° away from facing the puck. To first order, how does its shadow change?',
    choices: ['It is unchanged; only depth affects the shadow.', 'It narrows by about 13 %, because the width seen from the puck is w·cos 30°.', 'It narrows by about 50 %, because sin 30° = 0.5.', 'It narrows by a third, because 30° is a third of a right angle.'],
    answer: 1,
    explanation: 'Seen from the puck, a block turned through β presents a width w cos β; cos 30° = 0.866, a loss of 13 %. The loss is not linear: small turns cost almost nothing (cos 10° = 0.985) and large ones cost quickly (cos 45° = 0.707).',
  },
  {
    id: `${C}.lateral-path`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['depth-tradeoff', 'goaltender-depth'],
    prompt: 'A pass turns the shot line through 90°, seen from the middle of the goal line. A goaltender plays 1.2 m from the middle of the goal and moves in a straight line from one on-angle position to the other. How long is the path, in metres?',
    numeric: { value: 1.7, tolerance: 0.03, unit: 'm' },
    explanation: 's = 2 g sin(Δ/2) = 2 × 1.2 m × sin 45° = 1.70 m. The two positions and the middle of the goal line form an isosceles triangle with equal sides g; the path is its base, so it scales in direct proportion to depth.',
  },
  {
    id: `${C}.time-squared`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['depth-tradeoff'],
    prompt: 'In the model of the race against the pass, the goaltender pushes from rest with constant acceleration. If the time available after reacting is doubled, how does the deepest on-time depth change?',
    choices: ['It is unchanged.', 'It doubles.', 'It quadruples.', 'It increases by the square root of two.'],
    answer: 2,
    explanation: 'Distance from rest in time t is ½ a t², so the reachable path grows with the square of the time and g_max = a (T − τ)² / (4 sin(Δ/2)) quadruples. That is why the model’s answer is so sensitive to the assumed reaction and release times, and why none of its numbers should be quoted as fact.',
  },
  {
    id: `${C}.assumptions`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['depth-tradeoff', 'reaction-budget'],
    rules: ['nhl.faceoff.endZoneSpot.fromGoalLine', 'nhl.faceoff.endZoneSpot.fromCentreAxis', 'nhl.goal.width'],
    prompt: 'Which of these quantities in the race against the pass are assumptions, with no verified value for goaltenders or games in the Library? Tick every one.',
    choices: ['The distance between the two end-zone face-off spots.', 'The speed of the pass.', 'The goaltender’s reaction time.', 'The goaltender’s lateral acceleration.', 'The width of the goal mouth.'],
    answer: 1, answers: [1, 2, 3],
    explanation: 'The face-off spots and the goal width are fixed by the rule books (R) and the distance between the spots follows from them. Pass speed, goaltender reaction time and lateral acceleration have no verified source: the reaction time used is a general-population figure and the acceleration a round number. The laboratory leaves all three adjustable for that reason.',
  },
  {
    id: `${C}.gaze-study`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['quiet-eye', 'reaction-budget'], sources: ['panchuk-2006-gaze-behaviors-goaltenders'],
    prompt: 'What did the verified study of goaltenders’ gaze (wrist shots from 5 m and 10 m) report about saves compared with goals?',
    choices: [
      'Saves were more frequent from 10 m than from 5 m, because the goaltenders had more time.',
      'On saves the final fixation began earlier and lasted longer than on goals, and shot distance was not a factor.',
      'Goaltenders looked mainly at the shooter’s body rather than at the puck or stick.',
      'Goaltenders who stood deeper in the crease made more saves.',
    ],
    answer: 1,
    explanation: 'Panchuk and Vickers report a final fixation of 952.3 ms on saves against 826.1 ms on goals, beginning earlier on saves, located on the puck or stick in 70.53 % of trials, with shot distance not a factor. The study did not measure depth, and the shooter’s body drew the final gaze in 2.1 % of trials. The abstract gives no sample size; the thesis of the same study reports eight goaltenders.',
  },
  {
    id: `${C}.movement-class`, format: 'evidence-classification', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['depth-tradeoff', 'evidence-classes'], sources: ['bell-2008-goaltender-movement'],
    prompt: 'Which evidence class does this statement belong to? “In games of the 2003-04 and 2005-06 seasons, 24 NHL goaltenders made 39.7 ± 12.7 lateral movements per game.”',
    choices: CLASS_CHOICES, answer: classChoice('E'),
    explanation: 'A finding of a published observational study (Bell, Snydmiller and Game, 2008) with a stated population and sample. Not S, because it reports a count rather than an association between two variables; not M, because it was observed rather than computed.',
  },
  {
    id: `${C}.budget-ms`, format: 'statistical-interpretation', grading: 'auto', kind: 'short', level: 1,
    concepts: ['reaction-budget'],
    prompt: 'A shot is released at 25 m/s from 8.0 m. Ignore air resistance and assume a reaction time of 231 ms. How many milliseconds remain for movement after the reaction?',
    numeric: { value: 89, tolerance: 3, unit: 'ms' },
    explanation: 'Flight time 8.0 m ÷ 25 m/s = 320 ms; the budget is 320 − 231 = 89 ms. Both inputs are assumptions here: 231 ms is a general-population simple reaction time, not a goaltender’s, and 25 m/s a chosen speed. The method, not the 89 ms, is what the lecture establishes.',
  },

  /* ---------- written and applied work ---------- */
  {
    id: `${C}.explain-shadow`, format: 'conceptual-explanation', grading: 'rubric', kind: 'open', level: 2,
    concepts: ['central-projection', 'goaltender-depth', 'net-coverage', 'depth-tradeoff'],
    minWords: 200,
    prompt: 'Explain to a reader who has never played in goal why a goaltender narrower than the net can hide it, and why goaltenders nevertheless do not stand far out. Use the scale factor and the lateral path, give one worked number for each, and say which of your statements are geometry (M), which are measurement (E), and which are your interpretation (I). About 250–350 words.',
    rubric: [
      { id: 'projection', criterion: 'Central projection and the scale factor', max: 4, full: 'Explains the shadow as a central projection from the puck onto the goal plane, derives or states k = D/(D − g) from similar triangles, and gives a correct worked example (e.g. k = 1.33 for g = 1.5 m, D = 6 m).', partial: 'States that standing out “cuts the angle” without the factor, or with an arithmetic slip.' },
      { id: 'price', criterion: 'The price of depth', max: 3, full: 'Shows that the path between two on-angle positions is s = 2 g sin(Δ/2), proportional to depth, with a worked number, and that the time to cover it adds to a reaction time.', partial: 'Says depth costs movement without the proportionality or a number.' },
      { id: 'typing', criterion: 'Honest typing and limits', max: 3, full: 'Marks the formulas as model results (M) exact under stated premises (point puck, flat block, straight lines), any study as E with its limits, and the trade-off as interpretation; notes that the block is not a goaltender.', partial: 'Some statements typed, or limits mentioned without saying which premises.' },
    ],
    examinerNotes: 'Grounding: Lecture 2 (s = k w, k = D/(D − g); k = 1.18 at D = 10, 1.33 at 6, 2.00 at 3 for g = 1.5; g* = D(1 − w/W)); Lecture 3 (s = 2 g sin(Δ/2); 1.41 m per metre for Δ = 90°; g_max = a (T − τ)²/(4 sin(Δ/2)) with every input an assumption). Studies: bell-2008-goaltender-movement (24 NHL goaltenders, about 40 lateral movements a game, counts only); panchuk-2006-gaze-behaviors-goaltenders (quiet eye 952.3 vs 826.1 ms). Penalise any claimed goaltender reaction time, lateral speed or save percentage presented as fact: none is verified in the Library.',
  },
  {
    id: `${C}.depth-decision`, format: 'tactical-scenario', grading: 'rubric', kind: 'open', level: 3,
    concepts: ['goaltender-depth', 'depth-tradeoff', 'net-coverage', 'mouth-angle'],
    rules: ['nhl.faceoff.endZoneSpot.fromGoalLine', 'nhl.faceoff.endZoneSpot.fromCentreAxis', 'iihf.faceoff.endZoneSpot.fromGoalLine', 'iihf.faceoff.endZoneSpot.fromCentreAxis'],
    minWords: 200,
    prompt: 'A shooter holds the puck on the left end-zone face-off spot; a team-mate waits on the right spot. (a) Compute the mouth angle from the shooter on the NHL sheet. (b) For a block 1.00 m wide on angle at 1.0 m from the middle of the goal, estimate the covered fraction against the shooter and the lateral path to the on-angle position for the receiver. (c) Under assumptions you state (pass speed, release delay, reaction time, acceleration), decide whether the goaltender is set when the receiver shoots, and the deepest position from which he would be. (d) Repeat (a) and (c) for the IIHF sheet. Say which inputs your conclusion is most sensitive to.',
    rubric: [
      { id: 'angle', criterion: 'Mouth angle and geometry of the spots', max: 3, full: 'Places the NHL spot 20 ft out and 22 ft across (9.06 m from the goal’s middle, 47.7° off centre) and computes ω ≈ 7.8°; IIHF spot 6 m and 7 m (diagram values) gives ≈ 7.4°.', partial: 'Positions right, angle computed with a slip, or only one code.' },
      { id: 'coverage', criterion: 'Coverage and path', max: 3, full: 'Covered fraction about 92 % for the stated block (or a reasoned estimate via k and the bisector effect); path s = 2 g sin(Δ/2) with Δ ≈ 95.5° (NHL) or 98.8° (IIHF), about 1.48 m at g = 1 m.', partial: 'Path or coverage right, the other missing.' },
      { id: 'race', criterion: 'The race, with assumptions named', max: 4, full: 'States every assumed input and the formula g_max = a (T − τ)²/(4 sin(Δ/2)); e.g. 15 m/s, no delay, 0.231 s, 3 m/s² gives about 0.45 m (NHL), 0.49 m (IIHF), so at 1.0 m the goaltender is late; identifies the time terms as dominant because they enter squared.', partial: 'A conclusion without naming the assumptions, or without the sensitivity.' },
    ],
    examinerNotes: 'Values: nhl.faceoff.endZoneSpot.fromGoalLine (20 ft) and fromCentreAxis (22 ft): D = 9.06 m, φ = 47.7°, ω = 7.81°, pass 13.41 m, Δ = 95.5°, 2 sin(Δ/2) = 1.480; with 15 m/s, release 0, τ = 0.231 s, a = 3 m/s²: T = 0.894 s, g_max = 0.446 m; with 0.3 s release, 0.940 m. IIHF (diagram values 6 m and 7 m, iihf.faceoff.endZoneSpot.*): D = 9.22 m, φ = 49.4°, ω = 7.43°, pass 14 m, Δ = 98.8°, 2 sin(Δ/2) = 1.519, T = 0.933 s, g_max = 0.487 m. Coverage of the goal line by a 1.00 m block on angle 1.0 m from the goal’s middle against the NHL spot: about 92 %. Accept other stated assumptions if the arithmetic follows. No input among pass speed, reaction time or acceleration is a verified goaltender or game value.',
  },
  {
    id: `${C}.seminar-position`, format: 'conceptual-explanation', grading: 'rubric', kind: 'open', level: 2,
    concepts: ['goaltender-depth', 'depth-tradeoff', 'quiet-eye'],
    minWords: 250,
    prompt: 'Take one of the seminar’s two questions and argue a position in about 300–400 words. State the strongest objection from another position and answer it. Type every statement you rely on (R, E, M, I, H), and say which assumption your position needs most.',
    rubric: [
      { id: 'position', criterion: 'A clear, defended position', max: 3, full: 'States a position precisely and argues it from the course’s formulas and sources.', partial: 'A position, loosely argued.' },
      { id: 'objection', criterion: 'Objection answered', max: 3, full: 'States the strongest competing position fairly and answers it on its merits.', partial: 'An objection named but not answered, or a straw man.' },
      { id: 'typing', criterion: 'Evidence typed and assumptions named', max: 3, full: 'Every claim typed correctly; studies reported within their limits (counts only for Bell 2008; no stated sample and two distances for the gaze abstract); the key assumption named.', partial: 'Typing present but inconsistent, or study results overstated.' },
    ],
    examinerNotes: 'Sources: bell-2008-goaltender-movement (24 NHL goaltenders, 2003-04 and 2005-06; per game 39.7 ± 12.7 lateral, 31.5 ± 11.5 forward-back, 43.7 ± 10.3 vertical movements; abstract only, counts). panchuk-2006-gaze-behaviors-goaltenders (wrist shots 5 and 10 m; quiet eye on puck/stick 70.53 %; saves 952.3 ms vs goals 826.1 ms; distance not a factor; abstract gives no n; thesis reports N = 8). Model results from Lectures 2 and 3. Penalise a study cited for depth: neither measured it.',
  },
  {
    id: `${C}.lab-report`, format: 'tactical-scenario', grading: 'rubric', kind: 'open', level: 4, lab: 'lab-goalie',
    concepts: ['mouth-angle', 'net-coverage', 'goaltender-depth', 'depth-tradeoff'],
    minWords: 250,
    prompt: 'Report the laboratory session: for each of the three investigations, the set-up (saved in the laboratory and named), the numbers you read, the formula that predicts them, and any discrepancy with an explanation. Finish with the one assumption that moved a conclusion most, and by how much.',
    rubric: [
      { id: 'circles', criterion: 'Equal angles', max: 2, full: 'Three positions with equal mouth angle shown to lie on a circle through both posts, with distances from the goal’s middle compared.', partial: 'Positions found, circle not checked.' },
      { id: 'coverage', criterion: 'Full coverage and the short side', max: 3, full: 'Depth for 100 % coverage at three distances compared with g* = D(1 − w/W); the remaining opening off centre identified as the near-post (short) side and explained by the angle-bisector theorem.', partial: 'Numbers without the formula, or the opening without the reason.' },
      { id: 'recovery', criterion: 'On-time depth and sensitivity', max: 3, full: 'On-time depth for the spot-to-spot pass found, and the effects of doubling acceleration (×2) and halving reaction time (depends on T − τ, squared) predicted and observed.', partial: 'One change examined, or no prediction.' },
      { id: 'honesty', criterion: 'Model status', max: 2, full: 'States that every number is model output (M) and names the premises (point puck, rigid block, constant acceleration, no braking).', partial: 'Model status mentioned without premises.' },
    ],
    examinerNotes: 'Expected: circles of equal angle through both posts (inscribed-angle theorem); g* = 0.453 D for w = 1.00 m with W = 1.8288 m (1.36 m at 3 m, 2.72 m at 6 m, 4.53 m at 10 m); off-centre opening on the short (near-post) side when on the line to the goal’s middle; g_max ∝ a and ∝ (T − τ)². The laboratory’s movement model adds a top speed (default 3 m/s) and its depth rule may be perpendicular depth or arc radius: a student who notes such differences from the lecture’s formula should be credited, not penalised.',
  },
  {
    id: `${C}.critique`, format: 'literature-critique', grading: 'rubric', kind: 'open', level: 5,
    concepts: ['quiet-eye', 'depth-tradeoff', 'reaction-budget'],
    sources: ['bell-2008-goaltender-movement', 'panchuk-2006-gaze-behaviors-goaltenders', 'woods-2015-simple-reaction-time', 'wu-2002-slap-wrist-shots-thesis'],
    minWords: 300,
    prompt: 'The course rests its few empirical statements on four works: Bell et al. 2008 (goaltender movements), Panchuk and Vickers 2006 (gaze), Woods et al. 2015 (reaction time) and Wu 2002 (shot speed). For each, say what it measured, on whom, and what it can and cannot support in a model of goaltending. Then say which single new measurement would most improve the course’s model, and how you would make it.',
    rubric: [
      { id: 'accuracy', criterion: 'What each work measured', max: 4, full: 'Accurate population, sample and measure for all four, within what the Library records (including access level: abstract or full text).', partial: 'Two or three works described accurately.' },
      { id: 'limits', criterion: 'What each can and cannot support', max: 3, full: 'Separates measured from borrowed: counts not speeds (Bell); two distances, no pass or screen, small sample (Panchuk); general population, simplest response (Woods); stationary laboratory shots on artificial ice (Wu).', partial: 'Limits stated generically.' },
      { id: 'proposal', criterion: 'The measurement proposed', max: 3, full: 'A specific, feasible measurement (e.g. goaltenders’ lateral push acceleration or choice reaction time, or game pass speeds from tracking) with population, method and how it would enter g_max.', partial: 'A proposal without method or without its place in the model.' },
    ],
    examinerNotes: 'Records: bell-2008-goaltender-movement (abstract; 24 NHL goaltenders, 2003-04 and 2005-06; movement counts per game). panchuk-2006-gaze-behaviors-goaltenders (abstract; elite goaltenders; wrist shots on ice from 5 and 10 m; quiet eye on puck/stick 70.53 %, 952.3 ms saves vs 826.1 ms goals; abstract gives no n, thesis N = 8). woods-2015-simple-reaction-time (abstract, full text searched for the response device only; 1,469 adults 18–65; simple visual reaction 231 ms, 213 ms corrected; gaming-mouse button). wu-2002-slap-wrist-shots-thesis (full text; 40 subjects; slap shots of skilled men 30.0 ± 2.6 m/s; polyethylene sheet). Reward a proposal that targets the squared time term.',
  },
  {
    id: `${C}.oral`, format: 'oral-examination', grading: 'rubric', kind: 'open', level: 2,
    concepts: ['mouth-angle', 'central-projection', 'depth-tradeoff', 'reaction-budget'],
    minWords: 150,
    prompt: 'Answer briefly, as if aloud: (1) Why is distance alone a poor summary of a shooting position? (2) What does the scale factor D/(D − g) multiply, and why is that an assumption? (3) Why does depth cost more against a cross-ice pass than against a shot from the point? (4) What is the reaction budget, and which of its numbers does the Library actually hold?',
    rubric: [
      { id: 'angle', criterion: 'Angle versus distance', max: 2, full: 'Equal mouth angles lie on circles through the posts; foreshortening by cos φ.', partial: 'Mentions angle without the circle or cosine.' },
      { id: 'shadow', criterion: 'The scale factor', max: 2, full: 'It multiplies the width the goaltender presents, which is an assumed block, not a measurement.', partial: 'Formula without its object.' },
      { id: 'price', criterion: 'The price of depth', max: 2, full: 's = 2 g sin(Δ/2) grows with the angle the pass turns, independent of the shooter’s distance.', partial: 'Says “more movement” without the reason.' },
      { id: 'budget', criterion: 'The reaction budget', max: 2, full: 'Flight time minus reaction time; the Library holds a general-population reaction time and laboratory shot speeds, not goaltender or game values.', partial: 'Definition only.' },
    ],
    examinerNotes: 'See Lectures 1–3. Verified numbers available: woods-2015-simple-reaction-time (231 ms, general population), wu-2002-slap-wrist-shots-thesis (30.0 ± 2.6 m/s, laboratory). No goaltender reaction time, lateral acceleration or game shot speed is verified.',
  },
  {
    id: `${C}.research-angle`, format: 'research-assignment', grading: 'rubric', kind: 'open', level: 5, lab: 'lab-analytics',
    concepts: ['mouth-angle', 'net-coverage'],
    minWords: 400,
    prompt: 'Does the mouth angle at release predict whether an unblocked shot scores better than distance alone? Design the study: the data you would need (and where you would obtain it under its terms), the two models you would fit, how you would compare their calibration and discrimination, and what result would refute the hypothesis. If you have a shot file of your own, run a first version in the Analytics Workbench and report it as a pilot.',
    rubric: [
      { id: 'design', criterion: 'Design', max: 4, full: 'Two models (distance; mouth angle, or both), a held-out evaluation, calibration and discrimination measures, and a refutation criterion stated in advance.', partial: 'Models named without evaluation or refutation criterion.' },
      { id: 'data', criterion: 'Data and confounds', max: 3, full: 'Names the fields needed (shot coordinates, result, shot type, strength), their measurement error, and confounds (rebounds, rush, screens).', partial: 'Data named, confounds missing.' },
      { id: 'honesty', criterion: 'Honest reporting', max: 3, full: 'Pilot results, if any, reported as a pilot with sample size and without overclaiming; the hypothesis kept as H until tested.', partial: 'Overclaims from a small pilot.' },
    ],
    examinerNotes: 'The hypothesis is stated as H in Lecture 1; the Library holds no test of it. Mouth angle ω = arctan((y + W/2)/x) − arctan((y − W/2)/x). Reward pre-registration of the criterion and attention to coordinate error near the goal line, where ω changes fastest. Real data only through the student’s own downloads under their terms; nothing is bundled.',
  },
];
