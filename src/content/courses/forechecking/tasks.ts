import type { Task } from '../../schema.ts';

const TULSKY = 'tulsky-2013-zone-entries';

export const tasks: Task[] = [
  /* ---------------------------------------------------------- recall (auto) */
  {
    id: 'forechecking.purpose', format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['forecheck', 'breakout'],
    prompt: 'Which pair states the two purposes coaches give for a forecheck?',
    choices: [
      'To recover the puck high up the ice, or failing that to deny a controlled exit',
      'To draw a penalty, or failing that to force an icing',
      'To rest the defencemen, or failing that to change lines',
      'To block shots, or failing that to clear the slot',
    ],
    answer: 0,
    explanation: 'A forecheck is pressure in the opponent’s end. Its first aim is the puck itself, won close to the opposing goal; its second is to make the breakout give the puck up uncontrolled so that it can be won in the neutral zone. Both are coaching conventions (class C).',
  },
  {
    id: 'forechecking.f1-role', format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['forechecker-roles', 'angling'],
    prompt: 'What makes a forward “F1” on a given forecheck?',
    choices: [
      'He is the centre.',
      'He is the first forward to arrive, and so the one who pressures the puck carrier on an angle.',
      'He is the forward who stays high in the slot.',
      'He is the left winger, who locks back with the defencemen.',
    ],
    answer: 1,
    explanation: 'F1, F2 and F3 are numbered by order of arrival, not by position. F1 pressures and steers the carrier, F2 takes the nearest outlet or the loose puck, F3 stays high as support and first player back.',
  },
  {
    id: 'forechecking.above-the-puck', format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['forecheck-2-1-2', 'numerical-advantage'],
    prompt: 'A team forechecks in a 2-1-2. One pass beats both deep forecheckers. How many of that team’s skaters are still above the puck? (Give a number.)',
    accept: ['3', 'three'],
    explanation: 'The digits count the five skaters in layers: two deep, one high, two defencemen. With the two deep forwards passed, F3 and the two defencemen remain — three, against a breakout that may bring more. In a 1-2-2 four remain when F1 is beaten.',
  },
  {
    id: 'forechecking.breakout-names', format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['breakout-over', 'breakout-wheel', 'breakout-reverse'],
    prompt: 'The retrieving defenceman passes behind his own net to his partner, who starts the exit on the far side. Which breakout call is this?',
    choices: ['Up', 'Over', 'Wheel', 'Reverse'],
    answer: 1,
    explanation: '“Over” is the defence-to-defence pass behind the net. In a wheel the defenceman keeps the puck and skates it around the net; in a reverse he draws the chaser and leaves the puck back the way he came; “up” goes to the strong-side winger on the wall.',
  },
  {
    id: 'forechecking.counter-pairing', format: 'diagram-interpretation', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['forecheck-2-1-2', 'breakout', 'passing-lane'],
    figure: { kind: 'scenario', scenarioId: 'forecheck-2-1-2', frame: 1, overlay: 'lanes' },
    prompt: 'The figure shows the library 2-1-2 at the keyframe “Two deep”: dark forechecks, white’s left defenceman has the puck in the corner. By the design of the structure, which outlet is guarded by a single dark forward with nobody else near it?',
    choices: [
      'The pass behind the net to the partner',
      'The pass up the strong-side wall',
      'The pass to the centre in the middle',
      'None: every outlet has two forecheckers on it',
    ],
    answer: 2,
    explanation: 'F1 is on the carrier and F2 on the partner behind the net; the walls belong to the defencemen. The middle is left to F3 alone, so a completed pass to the low centre puts two forecheckers below the puck — the outlet the 2-1-2 concedes in exchange for its pressure.',
  },
  {
    id: 'forechecking.trapezoid-rule', format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['dump-and-chase', 'goalkeeper-restricted-area'], rules: ['nhl.goalkeeperRestrictedArea', 'iihf.goalkeeperRestrictedArea'],
    prompt: 'A puck is dumped into the corner, behind the goal line and outside the trapezoid. Under the NHL 2026-27 and IIHF 2026/27 rules, why does this help the forecheck?',
    choices: [
      'The goalkeeper may not play the puck there, so a skater must retrieve it under pressure.',
      'The play is whistled dead and the face-off is in the attacking zone.',
      'The defending team may not change lines.',
      'The puck is treated as iced.',
    ],
    answer: 0,
    explanation: 'Both books restrict the goalkeeper behind the goal line to the trapezoid (NHL Rule 1.8 / 27.8, IIHF Rule 1.8 / 27.7). A corner dump therefore has to be fetched by a defenceman skating towards his own end boards — the moment F1 is sent to exploit.',
  },
  {
    id: 'forechecking.tulsky-supply', format: 'statistical-interpretation', grading: 'auto', kind: 'short', level: 1,
    concepts: ['dump-and-chase', 'controlled-entry', 'zone-entry-data'], sources: [TULSKY],
    prompt: 'In Table 1 of Tulsky et al. (2013) the “rest of league” data set shows 0.62 shots per 5-on-5 entry when the puck was carried in and 0.28 when it was dumped in. How many times as many shots per entry followed a carried entry? (One decimal.)',
    numeric: { value: 2.2, tolerance: 0.1 },
    explanation: '0.62 / 0.28 ≈ 2.2. Every data set in the table shows a ratio above two. It is an association: pucks are dumped in when the line is defended, so the ratio is not the effect of choosing to carry.',
  },

  /* ---------------------------------------------------------- open (rubric) */
  {
    id: 'forechecking.compare-structures', format: 'conceptual-explanation', grading: 'rubric', kind: 'open', level: 2, minWords: 300,
    concepts: ['forecheck-1-2-2', 'forecheck-2-1-2', 'forechecker-roles', 'pinch'],
    prompt: 'Compare the 1-2-2 and the 2-1-2 forecheck on four dimensions: pressure on the first pass, coverage of the walls and of the middle, exposure behind the pressure, and cost in effort. For each statement you make, give its evidence class (convention, model, interpretation, measured evidence) and say what kind of data would be needed to turn it into a finding.',
    rubric: [
      { id: 'description', criterion: 'Accurate description of both structures', max: 3, full: 'Roles and starting layers of all five skaters in each structure, including when a defenceman pinches.', partial: 'Layers right, roles vague.' },
      { id: 'dimensions', criterion: 'Comparison on the four dimensions', max: 5, full: 'Each dimension argued from numbers and geometry: one against two on the first pass; forwards against pinching defencemen on the walls; F3 alone in the middle; four against three above the puck; one against two skaters at full effort.', partial: 'Two or three dimensions argued, or conclusions without reasons.' },
      { id: 'typing', criterion: 'Evidence classes', max: 3, full: 'Every statement typed; no convention or model result presented as a finding; the physiological records used only for what they measured.', partial: 'Typing present but inconsistent.' },
      { id: 'data', criterion: 'What would make it a finding', max: 2, full: 'Names observable outcomes (recoveries, controlled exits against, rushes against) and the need to compare like situations.', partial: 'Says “more data”.' },
    ],
    examinerNotes: 'All structural descriptions are class C. Counting arguments (one forechecker cannot press two defencemen; four against three skaters above the puck; two if a pinch fails) are class M. Cost is I: the only measured context is general — vigh-larsen-2024-physiology-ice-hockey-update (shifts about 30–80 s, nearly 50 % of distance at high-intensity speeds, high-intensity skating apparently compromised late in games) and brocherie-2018-locomotor-activities-periods (ten players, one game, 46.7 % fewer sprints in period 3 than period 1). No record compares forecheck systems; any stated win rate, recovery rate or “studies show” must be marked as unsupported. johnston-2018-hockey-plays-and-strategies may be named as a coaching text with a chapter on forechecking, but no content may be attributed to it (table of contents only).',
  },
  {
    id: 'forechecking.read-forecheck', format: 'diagram-interpretation', grading: 'rubric', kind: 'open', level: 3, minWords: 300,
    concepts: ['forecheck-1-2-2', 'breakout', 'passing-lane', 'breakout-over', 'breakout-up'],
    figure: { kind: 'scenario', scenarioId: 'forecheck-1-2-2', frame: 1, overlay: 'lanes' },
    prompt: 'The figure shows the library 1-2-2 at the keyframe “F1 steers” with the lane overlay (dark forechecks; white’s left defenceman has the puck). Say what this forecheck concedes and why: go through the outlets, explain each lane’s state from the positions of the forecheckers, name the breakout call you would make for white, and say what dark’s structure does next if you make it. Mark what is convention and what is model output.',
    rubric: [
      { id: 'outlets', criterion: 'Outlet-by-outlet reading', max: 4, full: 'All four outlets (partner, centre, strong-side winger, weak-side winger) with the forechecker responsible for each lane’s state.', partial: 'Some outlets, or states without the responsible player.' },
      { id: 'concedes', criterion: 'What it concedes and why', max: 4, full: 'Identifies the conceded outlet from the figure and explains it by F1’s route and the position of the second layer; links it to the design (first pass conceded, second contested).', partial: 'Names an outlet without the reasoning.' },
      { id: 'answer', criterion: 'The breakout call and the reply', max: 3, full: 'A named option with its justification and the forecheck’s next move (second layer shifting, defenceman sealing the wall, four above the puck).', partial: 'A call without the reply.' },
      { id: 'typing', criterion: 'Convention and model kept apart', max: 2, full: 'Lane states reported as model output on an illustration; roles as convention; the model’s blindness to wheel and rim noted where relevant.', partial: 'Treats the overlay as fact about real play.' },
    ],
    examinerNotes: 'Scenario forecheck-1-2-2, second keyframe “F1 steers”: A.F1 has come inside-out near the net, taking away the pass behind it to B.RD; A.F2 is on the strong-side wall near B.LW; A.F3 is in the middle; A.D2 strong side, A.D1 weak side at the line; B.C is in close low support. Expected pattern under default parameters (the student’s reading of the figure governs): the short pass to the centre is the most open lane, the wall pass to B.LW is contested by A.F2, the pass to the partner is contested by A.F1, the long pass to B.RW crosses A.F1 and A.F3. Convention (C): the 1-2-2 concedes the first pass and contests the second; here F1’s route invites the wall, where F2 waits and the strong-side defenceman seals. A good answer may choose the centre (then four dark skaters are still above him) or argue for over or wheel if F1’s route left them; accept any call that is justified from the lanes. Model limits: no net, no boards, static frame.',
  },
  {
    id: 'forechecking.seminar-oral', format: 'oral-examination', grading: 'rubric', kind: 'open', level: 3, minWords: 350,
    concepts: ['forecheck-1-2-2', 'neutral-zone-trap', 'forecheck-2-1-2', 'dump-and-chase'],
    sources: [TULSKY], rules: ['history.rules2005', 'history.twoLinePassRemoved'],
    prompt: 'Oral examination, answered in writing; take the questions in order. (1) “The 1-2-2 is a conservative system.” Agree or disagree, and say what you would need to see on the ice to decide. (2) “The trap killed scoring, and the 2005-06 rules were the cure.” Which parts of that sentence are documented fact, which are hypothesis, and what is missing? (3) Your team leads by one goal with ten minutes left. Which forecheck do you choose, and how sure can you be? In each answer name the evidence class of your main claim.',
    rubric: [
      { id: 'q1', criterion: 'Question 1', max: 3, full: 'Separates the counting argument (four above the puck) from behaviour (F1’s route, pinch triggers) and names an observable that would decide.', partial: 'Takes a side without the distinction.' },
      { id: 'q2', criterion: 'Question 2', max: 4, full: 'States the documented 2005-06 changes correctly, marks the causal story as hypothesis, and names the missing data (prevalence of trapping, scoring by era, the simultaneous changes).', partial: 'Gets the rule changes right but treats the story as established, or the reverse.' },
      { id: 'q3', criterion: 'Question 3', max: 4, full: 'A reasoned choice that weighs exposure, the cost of conceding the puck and late-game fatigue, with honest uncertainty.', partial: 'A choice with one consideration.' },
      { id: 'typing', criterion: 'Evidence classes throughout', max: 2, full: 'Each main claim typed correctly; no invented numbers.', partial: 'Mostly typed.' },
    ],
    examinerNotes: '(1) M: one presses, four above the puck; C: taught as a trap at the second pass; I: the label depends on triggers. (2) F from history.rules2005 and history.twoLinePassRemoved: centre red line eliminated for two-line passes; goal line to 11 ft and blue lines to 75 ft from the end boards, neutral zone 54 ft to 50 ft; tag-up off-side reinstated; trapezoid; no line change after icing; goalkeeper equipment reduced; shootout. The record gives no purpose and no scoring rates; the library has no measure of trapping. Mechanism hypothesis may lean on tulsky-2013-zone-entries (carried entries more than twice the shots per entry of dump-ins, 2011-12) but that is not evidence about the trap era. Any scoring-per-game figure, team or coach attribution for the trap is unsupported by the library and must not be credited. (3) Acceptable supports: asness-2018-pulling-goalie and beaudoin-2010-pulling-goalie only by analogy (risk when trailing); fatigue from brocherie-2018-locomotor-activities-periods, lignell-2018-high-intensity-skating, douglas-2020-local-positioning-in-match-demands; score effects only as hypothesis (the McCurdy records are bibliographic-only).',
  },
  {
    id: 'forechecking.lab-improved-structure', format: 'tactical-scenario', grading: 'rubric', kind: 'open', level: 4, minWords: 400, lab: 'lab-tactics',
    concepts: ['forecheck-1-2-2', 'forecheck-2-1-2', 'passing-lane', 'breakout', 'pinch'],
    prompt: 'Laboratory report and artefact. (a) For the 1-2-2 (“F1 steers”) and the 2-1-2 (“Two deep”), tabulate every outlet with its margin, verdict and interceptor, and the pressure on the carrier. (b) State what each structure concedes and write the comparison. (c) For each, report the one-forechecker move that closed the best outlet and what it opened. (d) Save your improved structure as your own scenario and describe it: what it denies, what it concedes, how many skaters it keeps above the puck, and the breakout that beats it. Name the saved scenario.',
    rubric: [
      { id: 'tables', criterion: 'Outlet tables', max: 4, full: 'Both structures, all four outlets, margins with verdicts and interceptors, pressure on the carrier, parameters stated.', partial: 'Incomplete tables or missing parameters.' },
      { id: 'comparison', criterion: 'Comparison and what is conceded', max: 4, full: 'Explains the differences by the position of the second forechecker and of F3, and ties them to the conventions of the lecture.', partial: 'Lists differences without explanation.' },
      { id: 'move', criterion: 'The one-move experiments', max: 3, full: 'One skater moved, all lanes re-read, the newly opened outlet identified and explained.', partial: 'Move reported without the re-reading.' },
      { id: 'artefact', criterion: 'The saved structure and its honesty', max: 4, full: 'A saved scenario with notes; a clear statement of what it still concedes and of the model’s limits (static frame, no net or boards, assumed parameters).', partial: 'A scenario presented as a solution without its cost.' },
    ],
    examinerNotes: 'Scenarios forecheck-1-2-2 and forecheck-2-1-2: A (dark) forechecks with F1, F2, F3, D1, D2; B (white) has B.LD on the puck with outlets B.RD, B.C, B.LW, B.RW. Expected pattern under default parameters — the student’s own readings govern and must be consistent: in the 1-2-2 at “F1 steers” the centre is the most open outlet, the wall is contested by F2 and the partner by F1; in the 2-1-2 at “Two deep” pressure on the carrier is clearly higher, the partner and the wall are closed, the middle (and through it the long weak-side pass) is open. Moving F3 deeper to close the middle leaves the weak side or the high slot open and fewer skaters above the puck; moving a second-layer forward of the 1-2-2 to the centre opens his wall. There is no alignment that closes everything and keeps four above the puck: a strong report shows the trade, not a winner. All results are class M; the conventions they are checked against are class C. Penalise claims about real effectiveness.',
  },
  {
    id: 'forechecking.test-design', format: 'research-assignment', grading: 'rubric', kind: 'open', level: 5, minWords: 600,
    concepts: ['forecheck', 'dump-and-chase', 'zone-entry-data', 'correlation-and-causation'],
    sources: [TULSKY],
    prompt: 'Research assignment. Design a study to test whether a 2-1-2 forecheck recovers more pucks, or concedes more rushes, than a 1-2-2 in real games. Define a forecheck instance and its outcomes; list what must be tagged for every instance; name the confounders and how you would handle them; say what sample you would want and why; and state which result would change a coach’s mind. Take the zone-entry study of Tulsky et al. (2013) as a model of hand-tracked data and say what it teaches about feasibility and about the limits of such data.',
    rubric: [
      { id: 'definitions', criterion: 'Definitions and outcomes', max: 4, full: 'An operational definition of a forecheck instance and of the structure used, with outcomes on both sides of the ledger (recovery, denied exit, controlled exit against, odd-man rush against, shots within a window).', partial: 'Outcomes on one side only, or structure left to the tagger’s impression.' },
      { id: 'tagging', criterion: 'What is tagged', max: 3, full: 'How the puck got in, positions or layers of the five skaters at retrieval, the breakout chosen, score, time, strength, personnel, opponent.', partial: 'A partial list.' },
      { id: 'confounding', criterion: 'Confounders and design', max: 5, full: 'Recognises that structure is chosen by coaches in response to score, opponent, fatigue and personnel; proposes comparison within team and situation, or an instructed alternation; discusses observer agreement.', partial: 'Names confounders without a way to handle them.' },
      { id: 'sources', criterion: 'Use of the record', max: 3, full: 'Reports Tulsky et al. exactly (330 games, hand tracking, more than 85 % observer agreement, at least 3,000 entries per table cell) and draws the lesson about selection.', partial: 'Uses the study loosely.' },
    ],
    examinerNotes: 'No library record compares forecheck structures: the assignment is a design, and an answer that reports a “known” result should lose marks. tulsky-2013-zone-entries (full text): 330 games of 2011-12 tracked by hand, full season for two teams, half season for two, about 7–10 games for most others; observers agreed on an entry more than 85 % of the time; each Table 1 cell has at least 3,000 5-on-5 entries; carried entries 0.53–0.62 shots per entry against 0.22–0.28 for dump-ins; offensive- and defensive-zone scores not repeatable between players within a season, neutral-zone measures repeatable. Lessons a strong answer draws: hand tracking at this scale is feasible; classifying a structure is harder than classifying an entry and needs an agreement check; structure, like entry type, is chosen in response to the situation (selection), so raw comparisons are not causal. Confounders with records: fatigue late in games (brocherie-2018-locomotor-activities-periods, lignell-2018-high-intensity-skating, douglas-2020-local-positioning-in-match-demands). Useful criteria for any resulting metric: franks-2016-meta-analytics (stability, discrimination, independence).',
  },
];
