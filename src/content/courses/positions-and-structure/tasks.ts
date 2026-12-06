import type { Task } from '../../schema.ts';

const C = 'positions-and-structure';
const BROCHERIE = 'brocherie-2018-locomotor-activities-periods';
const LYNG = 'topic-shift-length-lyng-2024-nhl-toi';
const GREEN = 'green-1976-time-motion-ice-hockey';
const LIGNELL = 'lignell-2018-high-intensity-skating';

/** GIA 101 — seven recall items (automatic) and six pieces of written or applied work (rubric). */
export const tasks: Task[] = [
  {
    id: `${C}.roster-rule`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['line-combinations', 'defenceman'], rules: ['nhl.team.dressedPlayers', 'diff.rosterSize'],
    prompt: 'Under NHL Rule 5.1 a team dresses 20 players for a game, two of them goalkeepers. How many skaters is that?',
    numeric: { value: 18, tolerance: 0.01, unit: 'skaters' },
    explanation: 'Eighteen skaters and two goalkeepers (NHL Rule 5.1). The IIHF book allows 22 players, up to 20 skaters and two goalkeepers. How the skaters are divided into forwards and defencemen is not in these composition rules: it is convention.',
  },
  {
    id: `${C}.rule-or-convention`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['line-combinations', 'goaltender', 'centre'], rules: ['nhl.team.dressedPlayers', 'iihf.team.playersOnIce'],
    prompt: 'Which of these statements is regulation rather than coaching convention?',
    choices: [
      'A team plays with three forwards and two defencemen.',
      'Forwards are organised in lines of three, defencemen in pairs.',
      'A team may have only one goalkeeper on the ice at a time.',
      'The centre supports the defencemen low in the defensive zone.',
    ],
    answer: 2,
    explanation: 'IIHF Rule 5.3: “Each team shall be allowed one (1) goalkeeper on the ice at one time.” The composition rules count skaters and goalkeepers; three forwards, two defencemen, lines, pairs and the duties of each position are conventions of coaching, however universal.',
  },
  {
    id: `${C}.faceoff-lineup`, format: 'diagram-interpretation', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['centre', 'winger', 'defenceman', 'face-off'],
    figure: { kind: 'rink', diagram: 'positions' },
    prompt: 'The diagram shows the conventional line-up at a centre-ice face-off. Which skaters of each team stand nearest their own goaltender, and who contests the puck?',
    choices: [
      'The wingers stand nearest the goaltender; a defenceman takes the draw.',
      'The two defencemen stand nearest the goaltender; the centre takes the draw with a winger on either side.',
      'The centre stands nearest the goaltender; the wingers take the draw.',
      'All five skaters stand on the centre line.',
    ],
    answer: 1,
    explanation: 'By convention the centre takes the face-off, the wingers flank him and the two defencemen line up behind, between the forwards and their own goaltender. The face-off is the one moment at which the positions are literally positions.',
  },
  {
    id: `${C}.shift-definitions`, format: 'statistical-interpretation', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['shift', 'time-on-ice'], sources: [BROCHERIE, LYNG],
    prompt: 'A video study of ten national-team players in one World Championship game reports a mean shift of 85.72 s. NHL statistics for 73 players in 2020-21 give 45.6 s of time on ice per shift. What is the soundest first reading of the gap?',
    choices: [
      'International players take shifts almost twice as long as NHL players.',
      'Shifts have halved in length over time.',
      'The two figures measure different things: the 85.72 s includes 41.71 s of stoppage, leaving 44.01 s of effective play.',
      'One of the two studies must be wrong.',
    ],
    answer: 2,
    explanation: 'Brocherie et al. define a shift as effective playing time (44.01 s) plus stoppage (41.71 s). With stoppages removed the figure is close to the NHL time-on-ice value. Before comparing two numbers, compare their definitions and their samples — here ten players in one game against a selected group of 73 players in one shortened season.',
  },
  {
    id: `${C}.strength-after-minor`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['strength-state', 'power-play', 'penalty-kill', 'misconduct'],
    rules: ['nhl.penalty.minor', 'nhl.penalty.misconduct', 'nhl.penalty.coincidental'],
    prompt: 'At five skaters a side, one player of team A receives a minor penalty and, at the same stoppage, one player of team B receives a misconduct. With what strength does play resume (NHL 2026-27)?',
    choices: [
      'Four skaters against four',
      'Five skaters for B against four for A',
      'Five skaters for A against four for B',
      'Five against five',
    ],
    answer: 1,
    explanation: 'The minor is served with no substitute (Rule 16.1), so A plays with four skaters. The misconduct removes B’s player for ten minutes but a substitute replaces him at once (Rule 22.1), so B keeps five: B is on the power play.',
  },
  {
    id: `${C}.zone-geography`, format: 'diagram-interpretation', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['point', 'slot', 'half-wall', 'net-front'],
    figure: { kind: 'rink', diagram: 'ice-geography' },
    prompt: 'On the diagram of the attacking zone, where is “the point”, and who conventionally plays there?',
    choices: [
      'Directly in front of the crease; a forward who screens the goaltender.',
      'On the side boards level with the face-off circle; a winger.',
      'Just inside the blue line towards the boards; an attacking defenceman.',
      'The centre of the zone between the circles; the centre.',
    ],
    answer: 2,
    explanation: 'The points are the two positions just inside the attacking blue line. The attacking team’s defencemen hold them to keep the puck in the zone. The other answers describe the net-front, the half-wall and the slot.',
  },
  {
    id: `${C}.legal-change`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['line-change', 'minor-penalty'], rules: ['nhl.tooManyMen', 'iihf.tooManyMen'],
    prompt: 'During play a replacement steps onto the ice before the player he replaces has left it. When is this legal under Rule 74.1?',
    choices: [
      'Never: the retiring player must be on the bench first.',
      'When the retiring player is within 5 ft (NHL) or 1.50 m (IIHF) of his bench and out of the play.',
      'Whenever the puck is in the attacking zone.',
      'Only if the referee has been told of the change.',
    ],
    answer: 1,
    explanation: 'Rule 74.1 in both codes allows a change on the fly provided the retiring player is within 5 ft / 1.50 m of the bench and out of the play. Otherwise it is too many men (IIHF: too many players) on the ice, a bench minor.',
  },

  /* ---------- written work ---------- */
  {
    id: `${C}.explain-roles`, format: 'conceptual-explanation', grading: 'rubric', kind: 'open', level: 2,
    concepts: ['centre', 'winger', 'defenceman', 'goaltender', 'slot'],
    figure: { kind: 'scenario', scenarioId: 'dzone-coverage', frame: 0 },
    minWords: 200,
    prompt: 'Using the first frame of the defensive-zone coverage scenario, explain in 250–350 words what each of the five defending skaters is conventionally responsible for with the puck in the corner, and why the responsibilities are divided this way. Say which of your statements are convention and which, if any, are regulation.',
    rubric: [
      { id: 'roles', criterion: 'Roles named correctly', max: 4, full: 'One defenceman pressures the puck carrier, the centre supports him low, the other defenceman holds the net-front, and the two wingers stay inside guarding the slot and the opposing points.', partial: 'Three or four of the five roles right.' },
      { id: 'why', criterion: 'Reasoning', max: 4, full: 'Explains the priority of the middle (slot and net-front) over the perimeter, why the centre rather than a winger goes low, and what the coverage concedes (the pass to the point).', partial: 'Describes without explaining priorities or cost.' },
      { id: 'typing', criterion: 'Convention and regulation kept apart', max: 2, full: 'States that the division of duties is coaching convention and that the rules prescribe only skaters and a goalkeeper.', partial: 'Mentions convention without the contrast.' },
    ],
    examinerNotes: 'The scenario (library id dzone-coverage, an illustrative model, class M) shows: A.D1 on the carrier in the corner, A.C in support, A.D2 at the net, A.W1 and A.W2 inside, between the slot and the points; its stated principles are “protect the middle first”, “pressure, support, and three in the house” and wingers defending “from the inside out”; its stated vulnerability is the low-to-high pass followed by a change of side. All of this is class C. Regulation available: nhl.team.dressedPlayers, iihf.team.dressedPlayers (teams are composed of skaters and goalkeepers), iihf.team.playersOnIce (one goalkeeper on the ice). Do not reward invented statistics about shot danger.',
  },
  {
    id: `${C}.strength-ledger`, format: 'tactical-scenario', grading: 'rubric', kind: 'open', level: 3,
    concepts: ['strength-state', 'power-play', 'penalty-kill', 'misconduct', 'game-structure'],
    rules: ['nhl.penalty.minor', 'nhl.penalty.coincidental', 'nhl.penalty.misconduct', 'nhl.goalkeeper.pulled', 'nhl.icing.shorthandedException', 'nhl.overtime.regularSeason'],
    minWords: 150,
    prompt: 'NHL regular-season game, third period. Write the strength ledger — skaters for A against skaters for B, with the rule behind every change — for this sequence: 4:00 a minor to A; 5:10 B scores; 9:00 one minor to each team at the same stoppage, nothing else on the clock; 12:00 a misconduct to B; 18:30 A, trailing, removes its goalkeeper; 20:00 the period ends level and overtime follows. Then answer: during which interval may a team ice the puck without a stoppage?',
    rubric: [
      { id: 'ledger', criterion: 'The ledger', max: 5, full: '5v5 to 4:00; 4v5 from 4:00; back to 5v5 at 5:10 because the minor ends when the opponent scores; 4v4 from 9:00 to 11:00; 5v5 after; no change at 12:00; six skaters against five from 18:30; three against three in overtime.', partial: 'One point per correct interval, to a maximum of four.' },
      { id: 'rules', criterion: 'Rules cited', max: 3, full: 'Rule 16.1 (minor), 19.1 (coincidental minors), 22.1 (misconduct), 5.3 (goalkeeper removed) and 84.1 (overtime) attached to the right changes.', partial: 'Two or three right.' },
      { id: 'icing', criterion: 'The icing question', max: 2, full: 'Only A between 4:00 and 5:10 (Rule 81.6: a side below the numerical strength of its opponent); not at four against four, where strength is equal.', partial: 'Names the interval without the reason, or includes the 4v4 interval.' },
    ],
    examinerNotes: 'nhl.penalty.minor (Rule 16.1: two minutes, no substitute; ends early if the opponent scores while the team is short-handed). nhl.penalty.coincidental (Rule 19.1: a single minor to each side with nothing else on the clock is played four skaters against four for the duration). nhl.penalty.misconduct (Rule 22.1: ten minutes, immediate substitute, team not short-handed). nhl.goalkeeper.pulled (Rule 5.3: the goalkeeper may be removed and another skater substituted, without goalkeeper privileges). nhl.overtime.regularSeason (Rule 84.1: three skaters and a goalkeeper a side, at most five minutes). nhl.icing.shorthandedException (Rule 81.6). After 18:30 B is at five skaters against six; accept an argument that B is then “below the numerical strength” of A only if the student flags that the record does not settle whether Rule 81.6 applies to a team facing an extra attacker — the Academy holds no verified text on that point.',
  },
  {
    id: `${C}.seminar-position`, format: 'conceptual-explanation', grading: 'rubric', kind: 'open', level: 2,
    concepts: ['centre', 'shift', 'line-combinations', 'defenceman'],
    sources: [LIGNELL, BROCHERIE, GREEN, LYNG],
    minWords: 350,
    prompt: 'Choose one of the three seminar questions (positions as jobs or starting points; the centre’s importance; short shifts as physiology or tactics) and defend a position in 400–600 words. Use the verified studies where they bear on your case, name their samples, state the strongest objection, and say what observation would change your mind.',
    rubric: [
      { id: 'thesis', criterion: 'Thesis and reasoning', max: 4, full: 'A clear thesis argued from stated premises, with convention, evidence and interpretation kept apart.', partial: 'A position without a chain of reasons.' },
      { id: 'evidence', criterion: 'Use of evidence', max: 4, full: 'Findings are reported accurately with population and sample (for example 36 NHL players in one game; ten players in one international game) and are not generalised beyond them.', partial: 'Findings right but stripped of their samples, or stretched.' },
      { id: 'objection', criterion: 'Objection and test', max: 3, full: 'States the strongest opposing view fairly and names a feasible observation that would decide between the two.', partial: 'An objection without a test.' },
    ],
    examinerNotes: 'Evidence the student may use. lignell-2018-high-intensity-skating (36 NHL players, one game): defencemen 29% more total skating and 47% longer on the ice; forwards 54% more high-intensity skating per minute; sprint speed 5–8% higher in periods 1 and 2 than in period 3 and overtime. douglas-2020-local-positioning-in-match-demands (20 players, 5 international matches): forwards more distance at very fast and sprint speeds, defencemen more at slow speeds; intensity reduced in the third period. brocherie-2018-locomotor-activities-periods (ten players, one World Championship game): shifts 85.72 s including 41.71 s stoppage; bench rest 4.5 min; 46.7% fewer sprints in period 3 than period 1; the authors caution that it is a single game. montgomery-1988-physiology-ice-hockey and vigh-larsen-2024-physiology-ice-hockey-update (reviews): shifts of 30–80 s; heart rate towards maximum each shift. green-1976-time-motion-ice-hockey (10 games, level not stated): 85.4 s per shift with 2.3 stoppages. topic-shift-length-lyng-2024-nhl-toi: about 46 s per shift, selected sample of 73. cox-1995-applied-physiology-ice-hockey: earlier studies may have little relevance to the current game. None of these records separates centres from wingers, and none tests a tactical explanation of shift length: such claims are convention or hypothesis. iihf.faceoff.procedure (2026/27: on a violation the offending team’s centre is ejected from the face-off) shows the rule text itself knows the centre as the face-off taker.',
  },
  {
    id: `${C}.lab-faceoff-and-change`, format: 'tactical-scenario', grading: 'rubric', kind: 'open', level: 4, lab: 'lab-tactics',
    concepts: ['line-change', 'shift', 'face-off', 'centre', 'defenceman', 'winger'],
    rules: ['nhl.tooManyMen', 'iihf.tooManyMen', 'nhl.benches', 'nhl.faceoff.procedure'],
    minWords: 120,
    prompt: 'In the Tactical Rink Lab build a scenario of your own in two parts. (1) A centre-ice face-off with both teams, every player labelled by position. (2) A three-frame line change on the fly by one team that never puts it in breach of the too-many-men rule: before, during and after. In each frame’s note count that team’s skaters who are in the play and state where the puck is; in the middle frame show the retiring players within the permitted distance of the bench. Cite the rule for your chosen code. Add a commentary of 120–200 words on when a change is safe and what it costs.',
    rubric: [
      { id: 'faceoff', criterion: 'Face-off line-up', max: 3, full: 'Twelve players, correctly labelled: centres at the spot, wingers either side, defencemen behind, goaltenders in goal.', partial: 'Line-up broadly right with labels missing or one team incomplete.' },
      { id: 'legal', criterion: 'Legality of the change', max: 4, full: 'In every frame no more than five skaters of the changing team are in the play; in the middle frame each retiring player is within 5 ft (NHL) or 1.50 m (IIHF) of the bench and out of the play before his replacement joins it; Rule 74.1 cited.', partial: 'Legal in outcome but the notes do not show the count or the distance.' },
      { id: 'sense', criterion: 'Tactical sense of the change', max: 3, full: 'The change is made with the puck far from the changing team’s goal or under its control, and is staggered so that the team is never without defenders between puck and goal.', partial: 'Legal but made at a moment that leaves the team exposed, without comment.' },
      { id: 'commentary', criterion: 'Commentary', max: 2, full: 'Identifies the cost of a change (seconds in which fewer players are in the play) and marks the “safe change” advice as convention.', partial: 'Describes the frames only.' },
    ],
    examinerNotes: 'Artefact task: grade the scenario and frame notes. nhl.tooManyMen (Rule 74.1 / 74.2: the retiring player “shall be within five feet (5’) of his players’ bench and out of the play before the change is made”; violation: bench minor). iihf.tooManyMen (1.50 m; rule titled “Too Many Players on the Ice”). nhl.benches (players’ benches beside the ice near centre; penalty benches across the ice in the neutral zone) and iihf.benches. nhl.faceoff.procedure (nine spots; at centre ice the visiting player sets his stick down first). The face-off line-up and the advice to change with the puck deep or in possession, forwards and defencemen staggered, are coaching convention (C). The drawn positions are the student’s model (M).',
  },
  {
    id: `${C}.observation-report`, format: 'video-analysis', grading: 'rubric', kind: 'open', level: 3,
    concepts: ['shift', 'line-change', 'possession', 'transition', 'line-combinations'],
    minWords: 300,
    prompt: 'From any broadcast of a full period, follow one forward line of one team and log every shift it takes: game-clock time on and off; how the shift began (face-off, and where; or a change on the fly, and where the puck was); the number of changes of possession; one moment at which you judged the support around the puck carrier; how the shift ended. Submit the log as a table and a report of 300–500 words: what the line’s shifts had in common, how your shift lengths compare with the verified measurements and why the comparison is limited, and what the broadcast did not let you see. (With your own footage, the Video Analysis laboratory will hold the log.)',
    rubric: [
      { id: 'log', criterion: 'Completeness and consistency of the log', max: 4, full: 'Every shift of the chosen line in the period is logged with all five fields, using one stated definition of possession and of the start and end of a shift.', partial: 'Shifts missing or fields filled inconsistently.' },
      { id: 'pattern', criterion: 'Analysis of pattern', max: 3, full: 'Draws at least two supported observations (for example how changes relate to puck position, or how shifts starting from different face-offs differ).', partial: 'Narrates shifts one by one.' },
      { id: 'comparison', criterion: 'Comparison with the literature', max: 3, full: 'Compares own game-clock shift lengths with the right kind of published figure and states why one line in one period cannot confirm or refute it.', partial: 'Compares with a figure defined differently (stoppages included) without noticing.' },
      { id: 'limits', criterion: 'Limits of the method', max: 2, full: 'Names what a puck-following broadcast hides (players away from the puck, the bench) and one way the log could be wrong.', partial: 'A generic disclaimer.' },
    ],
    examinerNotes: 'The protocol is the Academy’s own construction (M). Comparison figures: topic-shift-length-lyng-2024-nhl-toi (45.6 ± 5.3 s and 46.7 ± 4.6 s time on ice per shift; 73 selected NHL players, 2020-21); topic-shift-length-nhlcom-2024-fyi-on-toi (journalistic statement: roughly 35 to 45 s of game-clock time); brocherie-2018-locomotor-activities-periods (85.72 s including 41.71 s stoppage; 44.01 s effective; about 7.4 shifts per period); green-1976-time-motion-ice-hockey (85.4 s per shift with 2.3 stoppages averaging 27.1 s; continuous playing time 39.7 s; level not stated). A game-clock log is comparable to the time-on-ice and “effective” figures, not to the figures that include stoppages. No verified record gives a league-wide NHL average. Possession needs an operational definition; accept any that is stated and applied consistently.',
  },
  {
    id: `${C}.critique-shift-sources`, format: 'literature-critique', grading: 'rubric', kind: 'open', level: 5,
    concepts: ['shift', 'time-on-ice', 'line-change'],
    sources: [GREEN, BROCHERIE, LYNG, 'topic-shift-length-nhlcom-2024-fyi-on-toi', 'montgomery-1988-physiology-ice-hockey', 'vigh-larsen-2024-physiology-ice-hockey-update', 'cox-1995-applied-physiology-ice-hockey'],
    minWords: 600,
    prompt: '“The average shift is 45 seconds.” Write a critique of 800–1,200 words of the evidence the Research Library holds for and against this sentence. For each source state what was measured, on whom, how, and how much of it the Academy has read; decide which sources can be compared; and rewrite the sentence so that it claims exactly what the evidence supports. Finish by specifying the study that would settle the question.',
    rubric: [
      { id: 'sources', criterion: 'Description of the sources', max: 4, full: 'Each source is characterised by design, population, sample, definition of a shift and access level (abstract or full text), without error.', partial: 'Accurate figures with populations or definitions missing.' },
      { id: 'comparability', criterion: 'Comparability', max: 4, full: 'Separates figures that include stoppages from time-on-ice figures, reviews from primary studies, journalism from measurement, and notes the selected sample and the unresolved inclusion of goalkeepers in the NHL study.', partial: 'Notices some but not the definitional difference.' },
      { id: 'claim', criterion: 'The rewritten claim', max: 3, full: 'A sentence bounded by population, season, definition and uncertainty that the records support.', partial: 'A hedged but still general claim.' },
      { id: 'design', criterion: 'The study that would settle it', max: 3, full: 'A feasible design: complete league shift records for stated seasons, one definition, skaters separated by position, distribution reported and not only a mean.', partial: 'Calls for “more data” without a design.' },
    ],
    examinerNotes: 'green-1976-time-motion-ice-hockey (abstract): 10 games, level not stated; 14–21 shifts averaging 85.4 s; 2.3 stoppages per shift averaging 27.1 s; continuous playing time 39.7 s. brocherie-2018-locomotor-activities-periods (full text): ten national-team skaters, one World Championship game; 85.72 ± 4.89 s = 44.01 s effective + 41.71 s stoppage; authors caution it is a single game. topic-shift-length-lyng-2024-nhl-toi (abstract): 73 NHL players with COVID-19 in 2020-21 (47 forwards, 18 defencemen, 8 goalies), NHL online statistics; 45.6 ± 5.3 s and 46.7 ± 4.6 s per shift; a selected subgroup; the abstract does not say whether goalies are in the means. topic-shift-length-nhlcom-2024-fyi-on-toi (full text, journalism): “roughly … 35 to 45 seconds of game-clock time”, no dataset. montgomery-1988-physiology-ice-hockey and vigh-larsen-2024-physiology-ice-hockey-update (reviews, abstracts): shifts of 30 to 80 s. cox-1995-applied-physiology-ice-hockey: earlier studies may have little relevance to the current game. The Library’s own note: no peer-reviewed league-wide NHL shift-length study was found. A trend from 85 s (1976) to 46 s (2020-21) cannot be inferred: definitions and populations differ.',
  },
];
