import type { Lesson } from '../../schema.ts';

const TULSKY = 'tulsky-2013-zone-entries';

export const lessons: Lesson[] = [
  /* ------------------------------------------------------------------ lecture */
  {
    id: 'forechecking.1-structures-and-answers',
    courseId: 'forechecking',
    mode: 'lecture',
    title: 'Two Structures and the Breakouts That Answer Them',
    minutes: 90,
    summary:
      'The purpose of a forecheck and the roles in it; the 1-2-2 and the 2-1-2 compared on stated dimensions; the trap and the lock as relatives; the five breakout options and the game of counters; the dump-in as the forecheck’s supply line.',
    concepts: [
      'forecheck', 'forechecker-roles', 'forecheck-1-2-2', 'forecheck-2-1-2', 'neutral-zone-trap', 'left-wing-lock', 'pinch',
      'breakout', 'breakout-up', 'breakout-over', 'breakout-wheel', 'breakout-reverse', 'rim', 'dump-and-chase', 'controlled-entry', 'backcheck',
    ],
    blocks: [
      { type: 'heading', text: 'What a forecheck is for' },
      { type: 'claim', cls: 'C', text: 'A [[forecheck]] is [[pressure]] applied by the team without the puck in the opponent’s end. Coaches give it two purposes: to recover the puck high up the ice, close to the opposing goal; and, failing that, to deny a controlled exit — to make the [[breakout]] give the puck up along the boards or off the glass so that it can be won in the neutral zone.' },
      { type: 'claim', cls: 'M', text: 'Why the retrieval is a favourable moment, in the terms of TAC 301: the defenceman fetching a puck from his own corner skates away from the ice he wants to pass to, while the forechecker arrives with his velocity towards the puck. The velocity term of [[time-to-intercept]] favours the forechecker, and a puck won there is already inside the blue line, with no entry to make.' },
      { type: 'task', taskId: 'forechecking.purpose' },

      { type: 'heading', text: 'Roles: F1, F2, F3 and the defencemen' },
      { type: 'claim', cls: 'C', text: 'The [[forechecker-roles|forwards are numbered by order of arrival]], not by position. **F1** pressures the puck carrier on an angle that takes away part of the ice ([[angling]]). **F2** reads F1 and takes the nearest outlet or the loose puck. **F3** stays high in the middle: support if the puck is won, first player back if it is not ([[backcheck]]). The **defencemen** hold the offensive blue line; one may [[pinch]] down the wall to contest a pass to the winger, by convention only when a forward is above him to cover.' },
      { type: 'task', taskId: 'forechecking.f1-role' },
      { type: 'prose', text: 'The names of structures count the five skaters in layers outward from the puck. A 1-2-2 has one forechecker deep, two a layer higher, two defencemen; a 2-1-2 has two deep, one high, two defencemen. The digits say where bodies start, not what they do.' },

      { type: 'heading', text: 'The two reference structures' },
      { type: 'claim', cls: 'C', text: 'The [[forecheck-1-2-2|1-2-2]]: F1 steers the carrier to one side; the strong-side forward of the second layer attacks the pass up the wall and the other fills the middle; both defencemen stay above every opponent. It is taught as conceding the first touch and contesting the second pass.' },
      { type: 'figure', figure: { kind: 'scenario', scenarioId: 'forecheck-1-2-2', frame: 1, overlay: 'lanes' }, cls: 'M', caption: 'Library 1-2-2 at the keyframe “F1 steers”, lane overlay. Dark forechecks; white’s left defenceman has the puck in the corner. The lanes are model output on a coaching illustration.' },
      { type: 'claim', cls: 'C', text: 'The [[forecheck-2-1-2|2-1-2]]: F1 goes to the puck and F2 to the nearest escape — the partner or the far side behind the net; F3 reads from the high slot; the defencemen stand ready to pinch on both walls. It is taught as buying pressure at the price of depth.' },
      { type: 'figure', figure: { kind: 'scenario', scenarioId: 'forecheck-2-1-2', frame: 1, overlay: 'lanes' }, cls: 'M', caption: 'Library 2-1-2 at the keyframe “Two deep”, lane overlay: the same retrieval with two forecheckers below the tops of the circles.' },
      { type: 'table', cls: 'I', caption: 'The two structures compared by reasoning from numbers and geometry. No row is a measured result.', head: ['Dimension', '1-2-2', '2-1-2', 'Class'], rows: [
        ['Pressure on the first pass', 'One forechecker for two defencemen: he can take away the carrier’s time or the pass to the partner, not both.', 'Two forecheckers: carrier and nearest escape are both pressed.', 'M (counting)'],
        ['Walls', 'Covered by the second-layer forwards, who start near the half-walls.', 'Covered by the defencemen from the blue line — a longer skate, made by pinching.', 'C, M'],
        ['Middle', 'One second-layer forward and both defencemen are above it.', 'F3 alone.', 'C'],
        ['Exposure when beaten', 'Four skaters remain above the puck once F1 is passed.', 'Three remain once both deep forwards are passed; two if a pinch has also failed.', 'M (counting)'],
        ['Cost', 'One skater at full effort on each retrieval.', 'Two.', 'I'],
      ] },
      { type: 'task', taskId: 'forechecking.above-the-puck' },
      { type: 'claim', cls: 'E', sources: ['vigh-larsen-2024-physiology-ice-hockey-update', 'brocherie-2018-locomotor-activities-periods'], text: 'On cost, what is measured is general, not system-specific: a review describes shifts of about 30–80 s with nearly half the distance covered at high-intensity skating speeds, and high-intensity skating apparently compromised late in games; in one international game ten players made 46.7 % fewer sprints in the third period than in the first. No record measures the energy cost of one forecheck against another.' },

      { type: 'heading', text: 'Relatives: the trap and the lock' },
      { type: 'claim', cls: 'C', text: 'The [[neutral-zone-trap]] is a forecheck moved back: no pressure deep, one forward steering the breakout to a wall, the rest waiting across the neutral zone — in the 1-3-1 form three across and one defenceman behind. In the [[left-wing-lock]] one forward drops level with the defencemen when the puck is lost, making a line of three behind two forecheckers. Both make the 1-2-2’s trade further: more bodies above the puck, less pressure on it.' },
      { type: 'figure', figure: { kind: 'scenario', scenarioId: 'nz-trap-1-3-1', frame: 1, overlay: 'control' }, cls: 'M', caption: 'Library 1-3-1 trap at the keyframe “Steer”, control overlay: where white’s carrier can still reach the ice first.' },
      { type: 'claim', cls: 'M', rules: ['nhl.icing.definition', 'iihf.icing.definition'], text: 'The centre line gives the trap its teeth. Under both codes a puck shot from a team’s own half beyond the opposing goal line is [[icing]] (Rule 81.1). A carrier stopped short of the centre line therefore cannot answer a closed line with a dump-in without risking the whistle: the trap’s line of engagement is chosen to remove the standard answer.' },

      { type: 'heading', text: 'The other side: five breakouts' },
      { type: 'table', cls: 'C', caption: 'The breakout options as coaches name them', head: ['Call', 'What happens', 'What it needs'], rows: [
        ['Up', 'Defenceman to the strong-side winger on the wall, who moves it to the centre underneath.', 'A winger not yet covered when the puck arrives.'],
        ['Over', 'Defenceman to his partner behind the net, who exits on the far side.', 'A partner who is not pressed.'],
        ['Wheel', 'The defenceman keeps the puck, skates behind the net and up the far side.', 'Speed, and nobody waiting beyond the net.'],
        ['Reverse', 'He draws the chaser behind the net and leaves the puck back the way he came.', 'A chaser who has committed; a teammate arriving.'],
        ['Rim', 'The puck goes hard around the boards to the far wall.', 'A winger who wins it there; a last resort under pressure.'],
      ] },
      { type: 'figure', figure: { kind: 'scenario', scenarioId: 'breakout-reverse', frame: 1, overlay: 'lanes' }, cls: 'M', caption: 'Library reverse at the keyframe “Draw”: the chaser follows behind the net; the puck is about to go back the way it came.' },
      { type: 'claim', cls: 'M', text: 'What the model can say. [[breakout-up|Up]] and [[breakout-over|over]] are straight passes: their margins depend on how near a forechecker’s stick is to the lane. The [[breakout-reverse|reverse]] is the velocity rule in action: a default skater moving away at 6 m/s needs 4.69 s to a point 10 m behind him against 2.40 s from standing, so the puck is sent where the chaser is slowest to return. What it cannot say: the net is not an obstacle in the model, so the screen that makes a [[breakout-wheel|wheel]] work is invisible to it, and a [[rim]] follows the boards, not a straight lane. For those two the convention carries the argument alone.' },
      { type: 'task', taskId: 'forechecking.breakout-names' },

      { type: 'heading', text: 'A game of counters' },
      { type: 'table', cls: 'I', caption: 'What each structure concedes and denies, argued from where it puts its skaters (conventions read through counting and lanes; the Atlas records the pairings as “counters” relations)', head: ['Breakout', 'Against the 1-2-2', 'Against the 2-1-2'], rows: [
        ['Over', 'Conceded unless F1 chooses to take it away — and then the carrier has time.', 'Denied: F2 is on the partner.'],
        ['Wheel', 'Available: nobody waits beyond the net. It then meets the second layer.', 'Denied: F2 waits on the far side.'],
        ['Up', 'Contested: a forward is at the wall, a defenceman behind him.', 'Contested by a pinching defenceman, from farther away and with nobody behind him.'],
        ['Middle (the low centre)', 'A short pass underneath the second layer; four skaters are still above the centre.', 'The outlet the structure concedes: F3 alone guards it, and a completed pass leaves two forecheckers below the puck.'],
        ['Reverse', 'Little to gain: F1 steers, he does not chase.', 'The answer to a hard chase, if F2 has gone to the far side.'],
        ['Rim', 'Arrives at a covered wall.', 'Contested by the defencemen on the walls.'],
      ] },
      { type: 'task', taskId: 'forechecking.counter-pairing' },

      { type: 'heading', text: 'The supply line' },
      { type: 'claim', cls: 'C', text: 'Most forechecks begin with a puck the forechecking team sent in itself. [[dump-and-chase|Dump and chase]] gives up possession for territory; coaches call the dump-in the first pass of the forecheck. Its alternative is the [[controlled-entry]].' },
      { type: 'claim', cls: 'R', rules: ['nhl.goalkeeperRestrictedArea', 'iihf.goalkeeperRestrictedArea', 'diff.creaseAndTrapezoid'], text: 'Both rulebooks mark a trapezoid behind each goal and forbid the goalkeeper to play the puck behind the goal line outside it (NHL Rule 1.8 / 27.8: 22 ft at the goal line, 28 ft at the end boards; IIHF Rule 1.8 / 27.7: 6.80 m and 8.60 m). A puck dumped into the corner must therefore be fetched by a skater — F1’s target. See [[goalkeeper-restricted-area]].' },
      { type: 'claim', cls: 'S', sources: [TULSKY], text: 'What is measured about the supply line: in 330 hand-tracked NHL games of 2011-12, 5-on-5 entries with the puck carried in produced 0.53–0.62 shots per entry and dump-ins 0.22–0.28, across nine data sets each resting on at least 3,000 entries; goals per entry were 0.027–0.039 against 0.010–0.018 (Tulsky et al. 2013, Table 1). The authors found offensive- and defensive-zone results per entry essentially not repeatable between players within a season, and neutral-zone measures repeatable.' },
      { type: 'claim', cls: 'I', text: 'Read with care. Entries are chosen, not assigned: pucks are dumped when the line is defended, so the table does not show what a forecheck is worth to a team that had no better option ([[selection-bias]]). And shots per entry do not count what a forecheck may also buy — a denied exit, territory, a line change. The table is a reason to doubt the dump-in as a first choice, not a measurement of any forecheck structure.' },
      { type: 'figure', figure: { kind: 'scenario', scenarioId: 'entry-dump', frame: 2, overlay: 'control' }, cls: 'M', caption: 'Library dump-in at the keyframe “Race”: the defenceman arrives first with a forechecker on his back — the forecheck has begun.' },
      { type: 'task', taskId: 'forechecking.trapezoid-rule' },
      { type: 'task', taskId: 'forechecking.tulsky-supply' },
      { type: 'task', taskId: 'forechecking.compare-structures' },
      { type: 'task', taskId: 'forechecking.read-forecheck' },
    ],
  },

  /* ------------------------------------------------------------------ seminar */
  {
    id: 'forechecking.2-contested-questions',
    courseId: 'forechecking',
    mode: 'seminar',
    title: 'Conservative, Suppressive, Score-Dependent?',
    minutes: 60,
    summary: 'Three questions about forechecking that are usually answered with confidence and little evidence.',
    concepts: ['forecheck-1-2-2', 'forecheck-2-1-2', 'neutral-zone-trap', 'dump-and-chase', 'controlled-entry'],
    blocks: [
      { type: 'positions', question: 'Is the 1-2-2 a conservative system or just a patient one?', positions: [
        { label: 'Conservative', cls: 'M', argument: 'By counting: one skater presses, four stay above the puck. Whatever it is called, the structure spends less on pressure and risks less behind it than the 2-1-2. That is arithmetic about alignments, not a result about games.' },
        { label: 'Patient', cls: 'C', argument: 'Coaches teach it as a trap set one pass later: F1 makes the first pass predictable and the turnover is sought at the wall, where the receiver’s options are fewest. On this account it attacks the second pass instead of the first.' },
        { label: 'The label belongs to behaviour, not digits', cls: 'I', argument: 'The same five starting positions behave differently with an F1 who chases and defencemen who pinch on every wall pass. “Conservative” describes triggers and routes, which the name 1-2-2 does not fix.' },
      ], prompt: 'What would you have to observe on the ice, not on the whiteboard, to call a team’s 1-2-2 conservative?' },
      { type: 'positions', question: 'Did the trap suppress scoring?', positions: [
        { label: 'By its geometry it should', cls: 'H', sources: [TULSKY], argument: 'Hypothesis with a mechanism: the trap denies controlled entries; entries with possession were followed by more than twice the shots of dump-ins (Tulsky et al. 2013); so a league that traps more should shoot and score less. Each link is plausible; the chain has not been tested in any record the Academy holds.' },
        { label: 'What the rule record shows', cls: 'F', rules: ['history.rules2005', 'history.twoLinePassRemoved'], argument: 'For 2005-06 the NHL removed the centre red line for two-line passes, shortened the neutral zone from 54 ft to 50 ft by moving the blue lines, reinstated tag-up off-side, added the trapezoid, banned line changes after icing and reduced goalkeeper equipment. Several of these change the geometry a neutral-zone trap defends. The record lists the changes; it states no purpose and holds no scoring rates before or after.' },
        { label: 'Not shown', cls: 'I', argument: 'The library has no measure of how much teams trapped, nor of scoring by era. And the 2005-06 changes came together — goalkeeper equipment in the same package as the lines — so even a before-and-after comparison could not isolate the trap ([[correlation-and-causation]]). The popular claim is a hypothesis.' },
      ], prompt: 'Which single additional data set would move this question furthest?' },
      { type: 'positions', question: 'Should the forecheck depend on the score?', positions: [
        { label: 'Yes: the value of risk changes', cls: 'I', sources: ['asness-2018-pulling-goalie', 'beaudoin-2010-pulling-goalie'], argument: 'By analogy with a studied decision: models of pulling the goalkeeper find that a trailing team should accept a lower expected goal difference for a higher chance of points, because a team already losing gives up little if it concedes again (Asness and Brown 2018; Beaudoin and Swartz 2010 reach the same direction by simulation). If the logic transfers, a trailing team should accept the 2-1-2’s exposure and a leading team prefer the 1-2-2. The transfer is the Academy’s inference, not the papers’.' },
        { label: 'Careful: sitting back concedes the puck', cls: 'H', sources: [TULSKY], argument: 'A leading team that stops forechecking gives its opponent controlled exits and, later, entries with possession — the kind that were followed by more shots (Tulsky et al. 2013). Hypothesis: beyond some point passivity raises the risk it was meant to lower. Untested here.' },
        { label: 'The clock matters too', cls: 'E', sources: ['brocherie-2018-locomotor-activities-periods', 'lignell-2018-high-intensity-skating', 'douglas-2020-local-positioning-in-match-demands'], argument: 'High-intensity skating falls late in games: 46.7 % fewer sprints in the third period than the first in one international game (ten players); sprint-skating speed 5–8 % higher in the first two periods than in the third and overtime in one NHL game (36 players); reduced skating intensity in the third period over five international matches (20 players). None of these studies recorded forechecking; that a two-man forecheck is harder to sustain late is an inference from them.' },
      ] },
      { type: 'task', taskId: 'forechecking.seminar-oral' },
    ],
  },

  /* --------------------------------------------------------------- laboratory */
  {
    id: 'forechecking.3-laboratory',
    courseId: 'forechecking',
    mode: 'laboratory',
    title: 'Laboratory: What Does It Concede?',
    minutes: 90,
    summary: 'List every outlet of the 1-2-2 and the 2-1-2 with its model margin, move one forechecker to close the best one, and save an improved structure.',
    concepts: ['forecheck-1-2-2', 'forecheck-2-1-2', 'passing-lane', 'breakout', 'pinch'],
    blocks: [
      { type: 'prose', text: 'In both scenarios team A (dark) forechecks with F1, F2, F3, D1, D2 and team B (white) breaks out: the left defenceman B.LD has the puck in the corner, with B.RD, B.C, B.LW and B.RW as outlets. Use the default parameters first and write them down. What you record is the Academy’s lane model applied to a coaching illustration.' },
      { type: 'lab', lab: 'lab-tactics', params: { scenario: 'forecheck-1-2-2', overlay: 'lanes' }, title: 'Experiment 1 — the outlets of the 1-2-2',
        brief: 'Go to the keyframe “F1 steers”. For each of the four outlets record length, margin, verdict and interceptor, and the pressure on the carrier. Rank them. Which outlet does the structure concede, and is it the one F1 is steering towards? Then move ONE forechecker to close the best outlet and read all four lanes again: what opened?' },
      { type: 'lab', lab: 'lab-tactics', params: { scenario: 'forecheck-2-1-2', overlay: 'lanes' }, title: 'Experiment 2 — the outlets of the 2-1-2',
        brief: 'Go to the keyframe “Two deep” and make the same record. Which outlets did the second forechecker close, compared with the 1-2-2, and which did his absence from the second layer open? Find where F3 must stand for the middle pass to be at least “tight”, and record what that position concedes. Then advance to “The middle” and count the skaters of each team above the puck.' },
      { type: 'lab', lab: 'lab-tactics', params: { scenario: 'forecheck-1-2-2', overlay: 'lanes' }, title: 'Experiment 3 — an improved structure',
        brief: 'Starting from either scenario, rearrange the five forecheckers (positions only) so that no outlet is “open” at the pressure keyframe, or show by your attempts that this cannot be done without leaving fewer than three skaters above the puck. Save the result as your own scenario and write its coaching notes: what it denies, what it concedes, and the breakout that beats it.' },
      { type: 'claim', cls: 'M', text: 'Two limits to state in your report: the model does not know the net or the boards, so it cannot judge a wheel or a rim; and a structure that closes every lane on a still frame may be open a second later, when the players it relies on have moved.' },
      { type: 'task', taskId: 'forechecking.lab-improved-structure' },
      { type: 'heading', text: 'Beyond the model' },
      { type: 'prose', text: 'The laboratory tells you what a drawing concedes under assumptions. Whether a structure works against real opponents is a question for data, and the course ends by asking how that data would have to be collected.' },
      { type: 'task', taskId: 'forechecking.test-design' },
    ],
  },
];
