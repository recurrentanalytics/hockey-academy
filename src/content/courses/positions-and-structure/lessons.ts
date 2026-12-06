import type { Lesson } from '../../schema.ts';

const C = 'positions-and-structure';
const BROCHERIE = 'brocherie-2018-locomotor-activities-periods';
const LYNG = 'topic-shift-length-lyng-2024-nhl-toi';
const GREEN = 'green-1976-time-motion-ice-hockey';
const LIGNELL = 'lignell-2018-high-intensity-skating';
const DOUGLAS = 'douglas-2020-local-positioning-in-match-demands';

export const lessons: Lesson[] = [
  {
    id: `${C}.1-positions-and-structure`, courseId: C, mode: 'lecture', title: 'Six Positions, One Structure', minutes: 55,
    summary: 'What the rules fix and what convention adds: positions and their duties by zone, handedness, lines and shifts with the measurements that exist, the strength states of a game, its cycle of possession and transition, the geography of the attacking zone, and a first method for watching a shift.',
    concepts: ['centre', 'winger', 'defenceman', 'goaltender', 'handedness', 'line-combinations', 'shift', 'line-change', 'game-structure', 'strength-state', 'power-play', 'penalty-kill', 'possession', 'transition', 'slot', 'point', 'half-wall', 'net-front'],
    blocks: [
      { type: 'heading', text: 'What the rulebook knows' },
      { type: 'claim', cls: 'R', rules: ['nhl.team.dressedPlayers', 'iihf.team.dressedPlayers', 'iihf.team.playersOnIce', 'diff.rosterSize'], text: 'A team is composed of skaters and goalkeepers: 18 and 2 in the NHL (Rule 5.1), up to 20 and 2 under the IIHF (Rule 5.1). The IIHF text requires at least five skaters and one goalkeeper to start a game, and allows one [[goaltender|goalkeeper]] on the ice at a time (Rule 5.3).' },
      { type: 'claim', cls: 'I', rules: ['nhl.penalty.coincidental', 'nhl.overtime.regularSeason'], text: 'The Academy’s search of the NHL text found no sentence saying “six a side”; full strength is implied by rules that speak of “four skaters against four” or “three skaters and one goalkeeper”. Five skaters is the game’s premise, not its stated law.' },
      { type: 'claim', cls: 'C', text: 'Everything finer is convention: three forwards — a [[centre]] and two [[winger|wingers]] — and two [[defenceman|defencemen]]. The names describe where a player starts and what he is answerable for, not where he must stand.' },
      { type: 'figure', figure: { kind: 'rink', diagram: 'positions' }, caption: 'Six players a side at a centre-ice face-off: the one moment positions are literally positions.', cls: 'C' },
      { type: 'task', taskId: `${C}.rule-or-convention` },
      { type: 'task', taskId: `${C}.faceoff-lineup` },

      { type: 'heading', text: 'Duties by zone' },
      { type: 'table', cls: 'C', caption: 'Conventional responsibilities (coaching convention, not measurement)',
        head: ['Position', 'Defending zone', 'Neutral zone', 'Attacking zone'],
        rows: [
          ['Goaltender', 'Stops shots; plays loose pucks, behind the goal line only inside the trapezoid', 'Sees the whole sheet and talks', 'May be replaced by an extra skater'],
          ['Defencemen', 'One pressures the puck in the corner, one holds the net-front', 'Stand up at the blue line; first pass on the breakout', 'Hold the points and keep the puck in'],
          ['Wingers', 'Guard the slot and the opposing point; outlet on the half-wall', 'Give the attack width', 'First to the puck on the forecheck; boards and net-front'],
          ['Centre', 'Supports the defencemen low, as a third defender', 'Supports in the middle lane', 'Takes face-offs; high in the slot, first back'],
        ] },
      { type: 'figure', figure: { kind: 'scenario', scenarioId: 'dzone-coverage', frame: 0 }, caption: 'Defensive-zone coverage: pressure, support, net, and two wingers inside. An illustrative model of the convention.', cls: 'M' },
      { type: 'claim', cls: 'C', text: '[[handedness|Handedness]]: a left shot holds the blade on his left. On his own side of the ice the blade is towards the boards, which favours taking passes along the wall; on his off side it is towards the middle, which favours shooting. Coaches choose sides with this in mind.' },

      { type: 'heading', text: 'Lines, shifts and changes' },
      { type: 'claim', cls: 'C', rules: ['nhl.team.dressedPlayers'], text: 'Skaters play in [[line-combinations|lines of three forwards and pairs of two defencemen]], which take turns. A [[shift]] is one turn on the ice.' },
      { type: 'table', cls: 'E', caption: 'How long is a shift? Five sources, five different things',
        sources: [GREEN, 'montgomery-1988-physiology-ice-hockey', BROCHERIE, LYNG, 'topic-shift-length-nhlcom-2024-fyi-on-toi'],
        head: ['Source', 'Sample', 'Figure'],
        rows: [
          ['Green et al. 1976', '10 games; level not stated in the abstract', '85.4 s per shift, with 2.3 stoppages; 39.7 s continuous play'],
          ['Montgomery 1988 (review)', 'Literature to 1988', 'Shifts of 30 to 80 s; 4 to 5 min recovery'],
          ['Brocherie et al. 2018', '10 national-team skaters, one World Championship game', '85.72 s = 44.01 s effective + 41.71 s stoppage'],
          ['Lyng et al. 2024', '73 NHL players with COVID-19, 2020-21, league statistics', '45.6 s and 46.7 s time on ice per shift'],
          ['NHL.com 2024 (journalism)', 'No dataset', '“Roughly … 35 to 45 seconds of game-clock time”'],
        ] },
      { type: 'claim', cls: 'I', sources: [BROCHERIE, LYNG], text: 'The figures near 85 s count stoppages inside the shift; those near 45 s count running clock. They are not a trend and not a contradiction. No league-wide, peer-reviewed NHL average is in the Library.' },
      { type: 'task', taskId: `${C}.shift-definitions` },
      { type: 'claim', cls: 'E', sources: [LIGNELL, DOUGLAS], text: 'Roles show in movement data. In one game of 36 NHL players, defencemen were on the ice 47% longer and skated 29% further in total, while forwards did 54% more high-intensity skating per minute (Lignell et al. 2018). Tracking of 20 players over five international matches found the same direction, and lower intensity in the third period (Douglas & Kennedy 2020).' },
      { type: 'claim', cls: 'R', rules: ['nhl.tooManyMen', 'iihf.tooManyMen'], text: 'A [[line-change]] may be made on the fly if the retiring player is within 5 ft (NHL) or 1.50 m (IIHF) of the bench and out of the play (Rule 74.1); otherwise it is a bench minor.' },
      { type: 'task', taskId: `${C}.legal-change` },
      { type: 'task', taskId: `${C}.roster-rule` },

      { type: 'heading', text: 'The structure of a game' },
      { type: 'claim', cls: 'R', rules: ['nhl.game.periods', 'iihf.game.periods', 'diff.intermission'], text: '[[game-structure|A game]] is three twenty-minute periods of actual play (Rule 77.1), with intermissions of 18 minutes in the NHL and 15 under the IIHF (Rule 77.2), then overtime where the competition requires a winner.' },
      { type: 'claim', cls: 'R', rules: ['nhl.penalty.minor', 'iihf.penalty.minor', 'nhl.penalty.coincidental', 'nhl.penalty.misconduct', 'nhl.goalkeeper.pulled', 'nhl.icing.shorthandedException'], text: 'The [[strength-state]] changes by rule. A minor or major served without a substitute puts one team on the [[power-play]] and the other on the [[penalty-kill]], which alone may ice the puck. Single coincidental minors give four against four (NHL Rule 19.1); a misconduct changes nothing; a removed goalkeeper gives six skaters against five.' },
      { type: 'claim', cls: 'S', sources: ['beaudoin-2010-pulling-goalie'], text: 'Strength matters to scoring: in the 2007-08 NHL season a team with its goalkeeper removed scored about once every 8.5 minutes of six-against-five play (652.4 minutes observed), against once every 26 to 29 minutes at five against five.' },
      { type: 'task', taskId: `${C}.strength-after-minor` },
      { type: 'claim', cls: 'C', text: 'Within a strength state the game is a cycle: [[possession]], loss, [[transition]], possession by the other side. Coaches organise teaching around the phases of that cycle in each zone.' },
      { type: 'claim', cls: 'C', sources: ['johnston-2018-hockey-plays-and-strategies'], text: 'A standard coaching text shows the partition: Johnston and Walter’s chapter list runs from breakouts, neutral-zone play and zone entries to forechecking, backchecking, defensive-zone coverage, special teams and face-offs. (Chapter list from the publisher; the Academy has not read the book.)' },
      { type: 'claim', cls: 'S', sources: ['tulsky-2013-zone-entries'], text: 'Keeping possession across the blue line is associated with more offence: in 330 hand-tracked NHL games of 2011-12, entries with the puck carried in produced more than twice as many shots and goals per entry as dump-ins.' },

      { type: 'heading', text: 'Geography of the attacking zone' },
      { type: 'claim', cls: 'C', text: 'Four names recur. The [[slot]] is the middle of the zone in front of the goal, between the circles; the [[net-front]] is the ice at the edge of the crease; the [[point|points]] are just inside the blue line; the [[half-wall]] is the side boards about level with the circle.' },
      { type: 'figure', figure: { kind: 'rink', diagram: 'ice-geography' }, caption: 'Slot, points, half-walls and net-front: coaching vocabulary, not rulebook markings.', cls: 'C' },
      { type: 'claim', cls: 'M', rules: ['nhl.goal.width', 'iihf.goal.width'], text: 'One reason for the slot’s status follows from geometry: the angle the goal mouth presents to a shooter is widest on the central axis and narrows towards the boards and the goal line.' },
      { type: 'task', taskId: `${C}.zone-geography` },

      { type: 'heading', text: 'Watching a shift' },
      { type: 'claim', cls: 'M', text: 'A first protocol of the Academy’s own. For each shift of one line note: (1) the start — face-off, and where, or change on the fly, and where the puck was; (2) possession — who has the puck, and each time that changes; (3) support — when a team-mate has the puck, who is available on either side of him; (4) the end — how the change was made. Time it by the game clock.' },
      { type: 'task', taskId: `${C}.explain-roles` },
      { type: 'task', taskId: `${C}.strength-ledger` },
    ],
  },

  {
    id: `${C}.2-seminar-roles`, courseId: C, mode: 'seminar', title: 'Seminar: Jobs or Starting Points?', minutes: 60,
    summary: 'Three contested questions about positions and shifts, argued with the little evidence there is.',
    concepts: ['centre', 'winger', 'defenceman', 'shift', 'line-combinations'],
    blocks: [
      { type: 'positions', question: 'Are positions jobs or starting points?',
        positions: [
          { label: 'Jobs', cls: 'C', argument: 'Defined duties make team-mates predictable to each other. A defender who knows the centre will be low can commit to the puck carrier; without assignments every decision would have to be negotiated at speed.' },
          { label: 'Starting points', cls: 'I', rules: ['nhl.team.dressedPlayers', 'iihf.team.dressedPlayers'], argument: 'The rules know only skaters. Players rotate, cover for one another and exchange lanes; what persists is the set of tasks (pressure, support, net-front), not who performs them. The position is where you line up for the face-off.' },
          { label: 'The data show roles, coarsely', cls: 'E', sources: [LIGNELL, DOUGLAS], argument: 'Forwards and defencemen have measurably different movement profiles: defencemen longer on the ice and further in total, forwards more high-intensity skating per minute (36 NHL players, one game; 20 players, five international matches). Nothing in these records separates centres from wingers.' },
        ] },
      { type: 'positions', question: 'Is the centre the most important skater?',
        positions: [
          { label: 'Yes, by responsibility', cls: 'C', argument: 'The centre takes the face-offs, supports low in his own zone and links defence to attack through the middle. No other skater has duties in all three lanes.' },
          { label: 'The rule text singles him out, modestly', cls: 'R', rules: ['iihf.faceoff.procedure'], argument: 'The IIHF 2026/27 face-off rule ejects “the offending team’s centre” from the draw after a violation. The rulebook recognises the centre as the face-off taker — and as nothing more.' },
          { label: 'Unproven', cls: 'H', argument: 'Importance is an empirical claim about effect on results. It would need estimates of individual contribution compared across positions with team-mates and opponents accounted for. The Academy holds no such comparison; until then “most important” is a hypothesis.' },
        ] },
      { type: 'positions', question: 'Short shifts: physiology or tactics?',
        positions: [
          { label: 'Physiology', cls: 'E', sources: ['vigh-larsen-2024-physiology-ice-hockey-update', BROCHERIE, LIGNELL], argument: 'Heart rate climbs towards maximum during each shift (review, 2024). Late in games high-intensity work falls: 46.7% fewer sprints in period 3 than period 1 for ten players in one international game; sprint speed 5–8% lower in period 3 and overtime for 36 NHL players in one game.' },
          { label: 'Tactics', cls: 'C', sources: ['topic-shift-length-nhlcom-2024-fyi-on-toi'], argument: 'Coaches present short shifts as a choice: fresh players pressure harder, and frequent changes let a bench choose its match-ups. An NHL team-site article carries the creed in its title, “Shorter Shifts Win” — an opinion, not a study.' },
          { label: 'The question is under-determined', cls: 'I', sources: [GREEN, LYNG, 'cox-1995-applied-physiology-ice-hockey'], argument: 'Fatigue within a game does not show that shift length is set by fatigue. The published figures use different definitions and samples, and a 1995 review warned that older studies may not describe the current game. A test would relate shift length to performance within the same players.' },
        ] },
      { type: 'task', taskId: `${C}.seminar-position` },
    ],
  },

  {
    id: `${C}.3-lab-faceoff-and-change`, courseId: C, mode: 'laboratory', title: 'Laboratory: The Face-off and the Change', minutes: 75,
    summary: 'Set twelve players for a face-off, build a legal change on the fly frame by frame, then take the observation protocol to a real broadcast.',
    concepts: ['line-change', 'shift', 'face-off', 'possession', 'transition'],
    blocks: [
      { type: 'lab', lab: 'lab-tactics', title: 'A face-off and a legal change',
        brief: 'Start a new scenario. Set up a centre-ice face-off with both teams and label every player. Then build three frames in which one team changes on the fly: before (five skaters in the play), during (retiring players within 5 ft / 1.50 m of the bench and out of the play as replacements join) and after. Vary: where the puck is when the change starts (deep in the attacking zone, in the neutral zone, in the defending zone) and whether forwards and defencemen change together or in turn. Record in each frame’s note the count of skaters in the play and the distance from the nearest opponent with the puck to your goal. The positions are your model (M).' },
      { type: 'claim', cls: 'R', rules: ['nhl.tooManyMen', 'iihf.tooManyMen'], text: 'Rule 74.1: the retiring player must be within 5 ft (NHL) or 1.50 m (IIHF) of his bench and out of the play before the change is made; a breach is a bench minor.' },
      { type: 'task', taskId: `${C}.lab-faceoff-and-change` },
      { type: 'prose', text: 'Second assignment, away from the laboratory: watch one period of any broadcast and log one line’s shifts with the protocol from the lecture. If you have footage of your own, the Video Analysis laboratory (`lab-video`) will hold the log against the timeline.' },
      { type: 'task', taskId: `${C}.observation-report` },
    ],
  },
];
