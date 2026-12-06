import type { Task } from '../../schema.ts';

const TULSKY = 'tulsky-2013-zone-entries';

export const tasks: Task[] = [
  /* ---------------------------------------------------------- recall (auto) */
  {
    id: 'principles-of-play.tti-standing-skater', format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['time-to-intercept'],
    prompt: 'With the laboratory’s default skater (reaction 0.3 s, acceleration 4 m/s², top speed 8 m/s, reach 1.2 m), how many seconds does a standing skater need to bring his stick to a point 13.2 m away?',
    numeric: { value: 2.8, tolerance: 0.05, unit: 's' },
    explanation: 'He must skate 13.2 − 1.2 = 12 m. Reaching 8 m/s takes 2 s and covers 8 m; the remaining 4 m at 8 m/s take 0.5 s; add the reaction time: 0.3 + 2 + 0.5 = 2.8 s.',
  },
  {
    id: 'principles-of-play.velocity-matters', format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['time-to-intercept', 'pressure'],
    prompt: 'Two default skaters are each 10 m from the same point. One is skating towards it at 6 m/s, the other directly away from it at 6 m/s. What does the model say?',
    choices: [
      'They arrive together: the distance is the same.',
      'The one skating away arrives far later, because he must brake before he can come back.',
      'The one skating away arrives slightly later, by the reaction time only.',
      'The model cannot compare them: it ignores velocity.',
    ],
    answer: 1,
    explanation: 'The model keeps the speed along the line to the target. Moving towards it, the skater needs 1.24 s; moving away he must first brake (1.5 s, drifting further off) and then start from rest: 4.69 s. Direction of travel outweighs several metres of position.',
  },
  {
    id: 'principles-of-play.model-ignores', format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['time-to-intercept', 'measurement-vs-model'],
    prompt: 'Which of these does the Academy’s time-to-intercept model take into account?',
    choices: [
      'Whether the skater is facing the target or skating backwards',
      'Whether the target is on the skater’s forehand or backhand',
      'The skater’s current velocity along the line to the target',
      'How tired the skater is late in a shift',
    ],
    answer: 2,
    explanation: 'The model uses position, the velocity component towards the target, a reaction time, an acceleration, a top speed and a reach. Orientation, handedness, fatigue, skill and deception are all outside it, which is why its outputs are comparisons under assumptions and not measurements.',
  },
  {
    id: 'principles-of-play.lane-verdict', format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['passing-lane'],
    prompt: 'The lane overlay reports a margin of +0.10 s for a pass. Which of the laboratory’s three verdicts (one word) does that lane receive?',
    accept: ['tight'],
    explanation: 'The margin is the smallest difference between an opponent’s arrival and the puck’s arrival along the lane. Below zero the lane is closed, from zero to 0.25 s it is tight, above 0.25 s open. A margin of +0.10 s means the puck gets through, but only just under the model’s assumptions.',
  },
  {
    id: 'principles-of-play.offside-skates', format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['offside', 'odd-man-rush'], rules: ['nhl.offside.definition', 'iihf.offside.definition'],
    prompt: 'Under both the NHL 2026-27 and the IIHF 2026/27 rules, when is an attacking player off-side at the blue line?',
    choices: [
      'When his stick is over the blue line before the puck',
      'When both skates are completely over the leading edge of the blue line before the puck has completely crossed it',
      'When one skate touches the blue line before the puck',
      'When he is nearer the goal line than the last defender',
    ],
    answer: 1,
    explanation: 'Rule 83.1 in both books: skates decide, and a player is off-side when both skates are completely over the leading edge of the blue line before the puck completely crosses it. The tactical consequence is that the attack can have no depth ahead of the puck at the moment of entry.',
  },
  {
    id: 'principles-of-play.rush-figure', format: 'diagram-interpretation', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['odd-man-rush', 'passing-lane', 'gap-control'],
    figure: { kind: 'scenario', scenarioId: 'rush-2on1', frame: 2, overlay: 'lanes' },
    prompt: 'The figure shows the library 2-on-1 at the keyframe “Decision” with the lane overlay; dark attacks, the white defenceman is goal-side of both attackers. In the lane model, which movement of the defenceman lowers the margin of the cross-ice pass the most?',
    choices: [
      'Retreating straight back towards his crease',
      'Skating at the puck carrier, away from the receiver',
      'Moving onto the passing line, towards its receiving end',
      'Holding his position and waiting',
    ],
    answer: 2,
    explanation: 'The margin is set by how soon a stick can reach the tightest point of the lane. It falls steeply as the defender’s offset from the lane shrinks below about two metres, and more so towards the receiving end, where the puck arrives later. Retreating increases his offset; attacking the carrier moves him away from the lane.',
  },
  {
    id: 'principles-of-play.tulsky-table', format: 'statistical-interpretation', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['controlled-entry', 'dump-and-chase', 'selection-bias'], sources: [TULSKY],
    prompt: 'Tulsky et al. (2013) found that 5-on-5 entries with the puck carried in produced more than twice as many shots per entry as dump-ins in every one of their data sets (NHL 2011-12). What does this license?',
    choices: [
      'A causal claim: any team that carries the puck in more often will double its shots.',
      'An association: carried entries were followed by more shots, but entries were chosen by the players, not assigned, so the effect of the choice is not identified.',
      'Nothing: 330 games are too few to say anything.',
      'A rule: dump-ins should never be used.',
    ],
    answer: 1,
    explanation: 'The result is a robust statistical association (class S) — each table entry rests on at least 3,000 entries. But players carry when they have space and dump when they do not, so the two groups of entries differ in situation as well as in choice. That is a selection problem, not a sample-size problem.',
  },

  /* ---------------------------------------------------------- open (rubric) */
  {
    id: 'principles-of-play.explain-tti', format: 'conceptual-explanation', grading: 'rubric', kind: 'open', level: 2, minWords: 250,
    concepts: ['time-to-intercept', 'space-control', 'time-and-space'],
    prompt: 'Explain to a reader who has not taken this course how the Academy’s model computes time-to-intercept and how space control is built from it. State every assumption, say why the model reasons in time and not in distance, and name what it leaves out.',
    rubric: [
      { id: 'derivation', criterion: 'Derivation of time-to-intercept', max: 4, full: 'Reaction time with drift, reach subtracted, acceleration from the current speed along the line up to a top speed and then cruising, braking first when moving away — in the right order and with the reasoning.', partial: 'Names the ingredients but not how they combine, or omits the velocity term.' },
      { id: 'control', criterion: 'From arrival times to space control', max: 3, full: 'First arrival per team at each point; margin turned into a soft share by a logistic; average over a zone; link to the dominant region of Taki and Hasegawa.', partial: 'Describes ownership by first arrival without the soft share or the lineage.' },
      { id: 'time-not-distance', criterion: 'Why time rather than distance', max: 2, full: 'Shows with an example that equal distances give very different arrival times depending on velocity.', partial: 'Asserts it without an example.' },
      { id: 'limits', criterion: 'Assumptions and omissions', max: 3, full: 'Parameters are assumptions, not measurements; lists skill, orientation, handedness, deception, fatigue, turning and static targets; draws the conclusion that outputs are model results (class M), not measurements.', partial: 'Lists some omissions without drawing the conclusion.' },
    ],
    examinerNotes: 'Strong answers reproduce the control.ts logic: drift for τ at current velocity; D = distance − reach; if D ≤ 0 arrival at τ; u = speed along the line; accelerate at a to vmax then cruise; if u < 0 brake (|u|/a, u²/2a further) then from rest. Defaults 0.3 s, 4 m/s², 8 m/s, 1.2 m are assumptions. Worked values: standing 10 m → 2.40 s; towards at 6 m/s → 1.24 s; away at 6 m/s → 4.69 s. Control: logistic share with σ = 0.45 s (equal arrival 50 %). Lineage: taki-2000-dominant-region (time-based Voronoi; abstract read). Scale references allowed: topic-skating-acceleration-marino-1983 (2.96 m/s² mean over 6 m, n = 69), topic-skating-top-speed-nhl-edge (24.82 mph). Do not credit claims about findings of Fernández & Bornn, Spearman, Ritchie et al. or Inayatali & Chan: those records are bibliographic-only. The cross-line velocity component is discarded; targets are static.',
  },
  {
    id: 'principles-of-play.read-2on1', format: 'diagram-interpretation', grading: 'rubric', kind: 'open', level: 3, minWords: 300,
    concepts: ['odd-man-rush', 'passing-lane', 'gap-control', 'backcheck'],
    figure: { kind: 'scenario', scenarioId: 'rush-2on1', frame: 2, overlay: 'lanes' },
    prompt: 'The figure shows the library 2-on-1 at the keyframe “Decision” with the lane overlay (dark attacks; white has one defenceman and a backchecker). Analyse the white defenceman’s problem as geometry: what two quantities does his position affect, how do they trade off, what does the convention tell him to do, and what does the model add to or withhold from that convention? Say what the attackers should change to make his problem harder.',
    rubric: [
      { id: 'reading', criterion: 'Reading of the figure', max: 3, full: 'Identifies carrier, receiver, trailer, defenceman and backchecker correctly and reads the lanes and their margins as shown.', partial: 'Identifies the players but misreads what a margin is.' },
      { id: 'tradeoff', criterion: 'The trade-off', max: 4, full: 'Pressure on the carrier against the margin of the cross-ice lane, both as functions of position; the lane closes only within about two metres of the passing line; the role of the backchecker.', partial: 'States a dilemma without saying what varies with position.' },
      { id: 'typing', criterion: 'Convention, model, limits kept apart', max: 3, full: 'Labels “take the pass, leave the shooter” as convention (C), the margins as model (M), and names what the model omits here (backward skating, moving targets, the goaltender, deception).', partial: 'Mixes convention and model output.' },
      { id: 'attack', criterion: 'The attackers’ answer', max: 2, full: 'Width, timing of the pass before the lane closes, use of the trailer, argued with the lane geometry.', partial: 'Names an answer without the reason.' },
    ],
    examinerNotes: 'Scenario rush-2on1, keyframe “Decision”: A.F1 carrier, A.F2 wide, A.F3 trailer; B.D between and goal-side, B.BC backchecking, B.G in goal. Convention (C): defenceman stays in the middle, takes away the pass, goaltender takes the shooter; attackers stay wide and decide early. Model (M): static table from the lecture — attackers 10 m apart, defender 1 m goal-side of the line closes the pass (−0.26 s midway; −0.09 s when 3 m towards the carrier, with time to the carrier 1.02 s instead of 1.70 s); at 2 m the pass is open (+0.40 s). A lane’s margin is the minimum over all opponents, so the backchecker can close the far part of it. Limits: no penalty for skating backwards, targets fixed, goaltender not modelled, release and pass speed constant. The student’s numbers should be those of the figure or of their own lab readings; do not require the lecture’s table values. No real-world claim about 2-on-1 scoring rates is supported by the library — penalise invented statistics.',
  },
  {
    id: 'principles-of-play.carry-or-dump', format: 'statistical-interpretation', grading: 'rubric', kind: 'open', level: 3, minWords: 350,
    concepts: ['controlled-entry', 'dump-and-chase', 'selection-bias', 'zone-entry-data'], sources: [TULSKY],
    prompt: 'A coach reads Table 1 of Tulsky et al. (2013) and announces: “From now on we carry every puck in.” Write the analyst’s reply. Report the finding exactly (figures, sample, how the data were collected), say what kind of evidence it is, explain why the coach’s conclusion does not follow, and propose what the team could measure to decide.',
    rubric: [
      { id: 'exact', criterion: 'Exact report of the finding', max: 4, full: 'Shots per 5-on-5 entry 0.53–0.62 carried against 0.22–0.28 dumped; goals 0.027–0.039 against 0.010–0.018; 330 hand-tracked games of 2011-12; at least 3,000 entries per table entry; more than twice in every data set.', partial: 'Direction and rough size right, sample or collection missing.' },
      { id: 'class', criterion: 'Evidence class', max: 2, full: 'Statistical association (S), not a causal estimate, and says why the distinction matters here.', partial: 'Calls it correlation without applying it.' },
      { id: 'selection', criterion: 'The selection problem', max: 4, full: 'Entries are chosen, not assigned; carried entries come from better situations; the marginal entry differs from the average one; failed carries (turnovers at the line) are a cost the per-entry figures do not show.', partial: 'Mentions confounding without saying how it arises.' },
      { id: 'design', criterion: 'What to measure', max: 2, full: 'A feasible design: record the situation at the line (gap, numbers, speed) and compare like with like, or vary the instruction and track outcomes including shots against.', partial: 'Asks for “more data” without a design.' },
    ],
    examinerNotes: 'Record tulsky-2013-zone-entries (full text read). Table 1 shots carried/dumped: PHI for 0.55/0.24, PHI against 0.58/0.25, MIN for 0.58/0.26, MIN against 0.60/0.28, WSH for 0.56/0.25, WSH against 0.54/0.22, BUF for 0.53/0.24, BUF against 0.59/0.26, rest of league 0.62/0.28; goals ranges 0.027–0.039 and 0.010–0.018; shots include misses; 330 games (full season PHI and MIN, half season WSH and BUF, about 7–10 games for most others); observer agreement above 85 %. Authors’ conclusion: shot differential driven almost entirely by neutral-zone play; offensive- and defensive-zone scores not repeatable between players within a season. The selection argument is the Academy’s interpretation (I), not a finding of the paper. A strong answer does not swing to “dump-ins are fine”: it says the table cannot decide the marginal case. Do not credit numbers that are not in the record.',
  },
  {
    id: 'principles-of-play.lab-3on2', format: 'tactical-scenario', grading: 'rubric', kind: 'open', level: 4, minWords: 400, lab: 'lab-tactics',
    concepts: ['odd-man-rush', 'passing-lane', 'space-control', 'triangulation', 'gap-control'],
    prompt: 'Laboratory report and artefact. (a) Experiment 1: tabulate the margin of the cross-ice lane and the pressure on the carrier for each position of the defenceman you tried on the 2-on-1, and state at what gap the lane closed. (b) Experiment 2: report the control share before and after your single move against the cycle, and what ice was given up. (c) Experiment 3: save your own 3-on-2 with the two-defender alignment that leaves the fewest open lanes, describe it, give the attackers’ best answer, and repeat one reading with a changed parameter. Name the saved scenario in your report.',
    rubric: [
      { id: 'records', criterion: 'Records', max: 4, full: 'Complete before/after readings for all three experiments, one variable changed at a time, parameters stated.', partial: 'Readings for some experiments, or several things changed at once.' },
      { id: 'artefact', criterion: 'The saved 3-on-2', max: 4, full: 'A saved scenario with three attackers in a triangle and two defenders, coaching notes, and a reasoned claim that the alignment minimises open lanes among those tried.', partial: 'A scenario without the search or the notes.' },
      { id: 'reasoning', criterion: 'Explanation by principle', max: 4, full: 'Explains each result with time-to-intercept and lane geometry (offset from the lane, position along it, numbers) and gives the attackers’ answer.', partial: 'Describes what happened without why.' },
      { id: 'honesty', criterion: 'Status of the results', max: 3, full: 'Reports results as model output on illustrations, tests robustness with a changed parameter, and names what the model omits that would matter here.', partial: 'Mentions that it is a model without testing anything.' },
    ],
    examinerNotes: 'Scenarios: rush-2on1 (A.F1 carrier, A.F2, A.F3; B.D, B.BC, B.G), ozone-cycle (A.F1 with the puck in the corner at “Corner”; B in zone coverage: D1, C, D2, W1, W2, G), rush-3on2 (A.F1, A.F2, A.F3; B.D1, B.D2, B.BC, B.G). Expected structure, not expected numbers (the student’s readings govern and must be internally consistent): on the 2-on-1 the lane closes only when a defender is within roughly 1.5–2 m of the passing line, and moving towards the carrier lowers pressure time while raising the lane margin unless he stays near the line; against the cycle a single defender moved to the slot gains middle ice and gives up the wall or point. For the 3-on-2 there is no unique optimum: two defenders cannot hold both lanes closed and pressure the carrier; good answers show which lane they concede (typically the trailer’s) and why. Robustness: a higher pass speed raises margins, a shorter reaction time lowers them. Everything is class M; penalise any claim that the result shows what works in real games.',
  },
  {
    id: 'principles-of-play.model-validation', format: 'research-assignment', grading: 'rubric', kind: 'open', level: 5, minWords: 600,
    concepts: ['passing-lane', 'time-to-intercept', 'measurement-vs-model', 'space-control'],
    sources: ['topic-space-control-radke-2023', 'taki-2000-dominant-region'],
    prompt: 'Research assignment. Design a study that would validate, or refute, the Academy’s lane margin as a predictor of pass completion in real games. Specify the data (what must be tracked, at what resolution), how the model’s parameters would be estimated instead of assumed, the outcome and the baseline, the main threats to validity, and the results that would lead you to abandon or rebuild the model. Use only sources from the Research Library and state the access level of each.',
    rubric: [
      { id: 'data', criterion: 'Data and outcome', max: 4, full: 'Puck and player positions and velocities at the moment of release, pass events with outcome, and a clear definition of the unit of analysis.', partial: 'Names tracking data without what is needed from it.' },
      { id: 'estimation', criterion: 'Parameters and baseline', max: 4, full: 'A way to estimate reaction, acceleration, top speed, reach and pass speed from data, a held-out test, and a baseline such as pass length or nearest-defender distance.', partial: 'Proposes fitting without a baseline or held-out data.' },
      { id: 'threats', criterion: 'Threats to validity', max: 4, full: 'Selection (passes attempted are those judged open), unmodelled skill and deception, moving targets, tracking error, and score or strength-state effects.', partial: 'Lists threats without their consequence.' },
      { id: 'sources', criterion: 'Use of sources and refutation criteria', max: 3, full: 'Cites only library records, respects their access levels, and states in advance what result would count against the model.', partial: 'Cites correctly but gives no refutation criterion.' },
    ],
    examinerNotes: 'Usable records: topic-space-control-radke-2023 (abstract: passing metrics from tracking of 1,221 NHL games, 2021-22; forwards tend to complete fewer passes with smaller passing lanes; defencemen pass to forwards more than to partners; weak correlation with assists) and taki-2000-dominant-region (abstract: dominant region). Bibliographic-only records (radke-2021-passing-pressure, topic-space-control-radke-2022, fernandez-2018-wide-open-spaces, spearman-2018-beyond-expected-goals, topic-space-control-ritchie-2022, topic-space-control-inayatali-2024) may be named as existing work but no finding may be reported from them; the only tracking sample rate on record (12 per second for players, 60 for the puck) sits in a bibliographic-only record and should not be presented as verified by reading. Key point a strong answer must make: attempted passes are a selected sample — players attempt the passes they judge open — so completion given attempt understates how closed the unattempted lanes are. Franks et al. (franks-2016-meta-analytics, abstract) may be used for criteria of a good metric: stability, discrimination, independence.',
  },
];
