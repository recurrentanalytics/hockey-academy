/**
 * Atlas — rules and the rink (course HST 101 "Rules and the Rink").
 * Every definition of class R cites the verified rule records it rests on; values that the
 * rulebooks print only on a diagram are said to be diagram values.
 */
import type { Concept } from '../schema.ts';

export const concepts: Concept[] = [
  {
    id: 'rink', name: 'Rink', de: 'Eisfläche', department: 'studies', cls: 'R',
    definition: 'The enclosed ice surface on which the game is played. NHL Rule 1.2 fixes it at 200 ft by 85 ft; IIHF Rule 1.2 fixes the length at 60 m and permits any width from 26 m to 30 m.',
    rules: ['nhl.rink.length', 'nhl.rink.width', 'iihf.rink.length', 'iihf.rink.width', 'diff.rinkSize'],
    relations: [
      { type: 'prerequisite-of', to: 'zones' },
      { type: 'prerequisite-of', to: 'face-off-spots' },
      { type: 'related-to', to: 'international-ice' },
      { type: 'related-to', to: 'rulebook-edition' },
    ],
  },
  {
    id: 'zones', name: 'Zones', de: 'Drittel', department: 'studies', cls: 'R',
    definition: 'The three parts into which the two blue lines divide the ice between the goals. Each team has a defending zone (around its own goal), shares the neutral zone, and attacks the other team’s defending zone, which is its attacking zone.',
    rules: ['iihf.blueLine.width', 'nhl.blueLine.position', 'diff.zones'],
    relations: [
      { type: 'prerequisite-of', to: 'offside' },
      { type: 'related-to', to: 'blue-line' },
      { type: 'related-to', to: 'transition' },
      { type: 'prerequisite-of', to: 'point' },
    ],
  },
  {
    id: 'blue-line', name: 'Blue line', de: 'Blaue Linie', department: 'studies', cls: 'R',
    definition: 'One of the two blue lines, 12 in (NHL) or 30 cm (IIHF) wide, that bound the neutral zone and at which offside is judged. The NHL text places each 64 ft out from the goal line; the IIHF text gives no distance, and its Appendix VI diagram shows 22.5 m from the end of the rink.',
    rules: ['nhl.blueLine.width', 'nhl.blueLine.position', 'iihf.blueLine.width', 'iihf.blueLine.position'],
    relations: [
      { type: 'prerequisite-of', to: 'offside' },
      { type: 'prerequisite-of', to: 'delayed-offside' },
      { type: 'related-to', to: 'zones' },
      { type: 'related-to', to: 'point' },
    ],
  },
  {
    id: 'centre-line', name: 'Centre line', de: 'Mittellinie', department: 'studies', cls: 'R',
    definition: 'The red line, 12 in (NHL) or 30 cm (IIHF) wide, drawn across the rink at centre ice. It divides the ice into the two halves that the icing rule refers to. The NHL introduced it in 1943-44 “to speed up the game and reduce offside calls” and stopped counting it for two-line passes in 2005-06.',
    rules: ['nhl.centreLine.width', 'iihf.centreLine.width', 'nhl.icing.definition', 'history.centreRedLine', 'history.twoLinePassRemoved'],
    relations: [
      { type: 'prerequisite-of', to: 'icing' },
      { type: 'related-to', to: 'blue-line' },
      { type: 'related-to', to: 'face-off-spots' },
    ],
  },
  {
    id: 'goal-line', name: 'Goal line', de: 'Torlinie', department: 'studies', cls: 'R',
    definition: 'The thin red line drawn across the full width of the ice 11 ft (NHL) or 4.0 m (IIHF) from each end, on which the goal stands. The puck must cross it entirely between the posts for a goal, and beyond it for icing.',
    rules: ['nhl.goalLine.fromEndBoards', 'nhl.goalLine.width', 'iihf.goalLine.fromEndBoards', 'iihf.goalLine.width'],
    relations: [
      { type: 'prerequisite-of', to: 'goal-scored' },
      { type: 'prerequisite-of', to: 'icing' },
      { type: 'related-to', to: 'goal-crease' },
      { type: 'related-to', to: 'goalkeeper-restricted-area' },
    ],
  },
  {
    id: 'goal-crease', name: 'Goal crease', de: 'Torraum', department: 'studies', cls: 'R',
    definition: 'The area in front of each goal marked by a red line: straight sides just outside the posts closed by an arc centred on the middle of the goal line. It is a volume, extending upward to the height of the crossbar, and in the IIHF text the marked line belongs to it.',
    rules: ['nhl.crease.definition', 'iihf.crease.definition', 'diff.creaseAndTrapezoid'],
    relations: [
      { type: 'related-to', to: 'goaltender' },
      { type: 'related-to', to: 'goal-line' },
      { type: 'related-to', to: 'goalkeeper-restricted-area' },
      { type: 'related-to', to: 'net-front' },
    ],
  },
  {
    id: 'goalkeeper-restricted-area', name: 'Goalkeeper’s restricted area (trapezoid)', de: 'Trapez (Spielbereich des Torhüters)', department: 'studies', cls: 'R',
    definition: 'The trapezoid marked behind each goal between the goal line and the end boards. Behind the goal line the goalkeeper may play the puck only inside it; both the NHL and the IIHF books have it, with different dimensions.',
    rules: ['nhl.goalkeeperRestrictedArea', 'iihf.goalkeeperRestrictedArea', 'diff.creaseAndTrapezoid'],
    relations: [
      { type: 'related-to', to: 'goaltender' },
      { type: 'related-to', to: 'goal-crease' },
      { type: 'related-to', to: 'dump-and-chase' },
      { type: 'related-to', to: 'rulebook-edition' },
    ],
  },
  {
    id: 'face-off', name: 'Face-off', de: 'Bully', department: 'studies', cls: 'R',
    definition: 'The restart of play, contested by one player of each team at a marked spot. Both codes require every face-off to take place on one of the nine face-off spots; in the NHL text the defending player sets his stick down first at the eight spots away from centre, the visiting player at centre ice.',
    rules: ['nhl.faceoff.procedure', 'iihf.faceoff.procedure'],
    relations: [
      { type: 'related-to', to: 'centre' },
      { type: 'related-to', to: 'icing' },
      { type: 'related-to', to: 'offside' },
      { type: 'related-to', to: 'game-structure' },
    ],
  },
  {
    id: 'face-off-spots', name: 'Face-off spots', de: 'Bullypunkte', department: 'studies', cls: 'R',
    definition: 'The nine marked points at which every face-off is conducted: one blue spot at centre ice, four red spots in the neutral zone near the blue lines, and two red spots in each end zone. The centre spot and the four end-zone spots lie at the middle of face-off circles.',
    rules: ['nhl.faceoff.procedure', 'iihf.faceoff.procedure', 'nhl.faceoff.endZoneSpot.fromGoalLine', 'nhl.faceoff.neutralSpot.fromBlueLine', 'iihf.faceoff.neutralSpot.fromBlueLine', 'nhl.faceoff.circle.radius'],
    relations: [
      { type: 'prerequisite-of', to: 'face-off' },
      { type: 'related-to', to: 'hybrid-icing' },
      { type: 'related-to', to: 'rink' },
    ],
  },
  {
    id: 'offside', name: 'Offside', de: 'Abseits', department: 'studies', cls: 'R',
    definition: 'The rule that attacking players may not precede the puck into the attacking zone. In both codes the skates decide: a player is off-side when both skates are completely over the leading edge of the blue line before the puck has completely crossed it.',
    rules: ['nhl.offside.definition', 'iihf.offside.definition'],
    relations: [
      { type: 'prerequisite-of', to: 'delayed-offside' },
      { type: 'prerequisite-of', to: 'controlled-entry' },
      { type: 'related-to', to: 'blue-line' },
      { type: 'related-to', to: 'coachs-challenge' },
      { type: 'related-to', to: 'gap-control' },
    ],
  },
  {
    id: 'delayed-offside', name: 'Delayed offside (tag-up)', de: 'Verzögertes Abseits', department: 'studies', cls: 'R',
    definition: 'The linesperson’s suspension of an off-side call when the attacking team has not yet touched the puck. The call is waved off if all attacking players clear the zone at the same instant by skate contact with the blue line, or if the defending team brings the puck out.',
    rules: ['nhl.offside.delayed', 'iihf.offside.delayed'],
    relations: [
      { type: 'instance-of', to: 'offside' },
      { type: 'related-to', to: 'blue-line' },
      { type: 'related-to', to: 'dump-and-chase' },
    ],
  },
  {
    id: 'icing', name: 'Icing', de: 'Unerlaubter Weitschuss', department: 'studies', cls: 'R',
    definition: 'The stoppage called when a team at equal or superior numerical strength shoots, bats or deflects the puck from its own half of the ice beyond the opposing goal line. A team below the strength of its opponent is exempt.',
    rules: ['nhl.icing.definition', 'iihf.icing.definition', 'nhl.icing.shorthandedException', 'iihf.icing.shorthandedException'],
    relations: [
      { type: 'prerequisite-of', to: 'hybrid-icing' },
      { type: 'related-to', to: 'centre-line' },
      { type: 'related-to', to: 'goal-line' },
      { type: 'related-to', to: 'penalty-kill' },
    ],
  },
  {
    id: 'hybrid-icing', name: 'Hybrid icing', de: 'Hybrid-Icing', department: 'studies', cls: 'R',
    definition: 'The method both codes now use to complete an icing call: the linesperson judges which player would touch the puck first, no later than the instant the first player reaches the end-zone face-off dots, and calls icing if it is too close to tell. Neither book uses the word “hybrid”.',
    rules: ['nhl.icing.hybrid', 'iihf.icing.hybrid', 'diff.icing'],
    relations: [
      { type: 'instance-of', to: 'icing' },
      { type: 'related-to', to: 'face-off-spots' },
      { type: 'related-to', to: 'rulebook-edition' },
    ],
  },
  {
    id: 'minor-penalty', name: 'Minor penalty', de: 'Kleine Strafe', department: 'studies', cls: 'R',
    definition: 'A penalty of two minutes during which the offender is off the ice and no substitute is permitted, so that his team plays one skater short. A bench minor costs the same but is served by a designated player; a double minor lasts four minutes. If the short-handed team concedes a goal, the first of its minors ends (not majors, and not on a penalty shot).',
    rules: ['nhl.penalty.minorEndsOnGoal', 'iihf.penalty.minorEndsOnGoal', 'nhl.penalty.minor', 'iihf.penalty.minor', 'nhl.penalty.benchMinor', 'iihf.penalty.benchMinor', 'nhl.penalty.doubleMinor', 'iihf.penalty.doubleMinor'],
    relations: [
      { type: 'prerequisite-of', to: 'strength-state' },
      { type: 'prerequisite-of', to: 'power-play' },
      { type: 'prerequisite-of', to: 'penalty-kill' },
      { type: 'related-to', to: 'major-penalty' },
    ],
  },
  {
    id: 'major-penalty', name: 'Major penalty', de: 'Große Strafe', department: 'studies', cls: 'R',
    definition: 'A penalty of five minutes off the ice with no substitute. Repeated majors bring automatic ejection: a game misconduct on the third major in one game under the NHL book, on the second under the IIHF book.',
    rules: ['nhl.penalty.major', 'iihf.penalty.major', 'diff.matchPenaltyAndEjections'],
    relations: [
      { type: 'related-to', to: 'minor-penalty' },
      { type: 'related-to', to: 'misconduct' },
      { type: 'prerequisite-of', to: 'strength-state' },
    ],
  },
  {
    id: 'misconduct', name: 'Misconduct', de: 'Disziplinarstrafe', department: 'studies', cls: 'R',
    definition: 'A penalty against the individual rather than the team: the player is off the ice for ten minutes but a substitute replaces him at once, so the team is not short-handed. A game misconduct removes the player for the rest of the game, again with a substitute.',
    rules: ['nhl.penalty.misconduct', 'iihf.penalty.misconduct', 'nhl.penalty.gameMisconduct', 'iihf.penalty.gameMisconduct'],
    relations: [
      { type: 'related-to', to: 'major-penalty' },
      { type: 'related-to', to: 'minor-penalty' },
      { type: 'related-to', to: 'strength-state' },
    ],
  },
  {
    id: 'penalty-shot', name: 'Penalty shot', de: 'Penalty', department: 'studies', cls: 'R',
    definition: 'A free attempt on goal by one skater against the goalkeeper, starting from the centre face-off spot with the puck kept moving toward the goal line. Both rule texts state its purpose: to restore a scoring opportunity lost through an infraction.',
    rules: ['nhl.penalty.penaltyShot', 'iihf.penalty.penaltyShot'],
    relations: [
      { type: 'related-to', to: 'shootout' },
      { type: 'related-to', to: 'minor-penalty' },
      { type: 'related-to', to: 'goal-scored' },
    ],
  },
  {
    id: 'overtime', name: 'Overtime', de: 'Verlängerung', department: 'studies', cls: 'R',
    definition: 'Extra sudden-death play to decide a game tied after three periods. Its length and what follows it depend on the code and the type of game: five minutes at three skaters a side in the NHL regular season and IIHF preliminary games, ten minutes in IIHF playoff games, and full twenty-minute periods in the NHL playoffs.',
    rules: ['nhl.overtime.regularSeason', 'nhl.overtime.playoffs', 'iihf.overtime.regularSeason', 'iihf.overtime.playoffs', 'iihf.overtime.goldMedalGame', 'diff.overtime'],
    relations: [
      { type: 'prerequisite-of', to: 'shootout' },
      { type: 'related-to', to: 'game-structure' },
      { type: 'related-to', to: 'strength-state' },
      { type: 'related-to', to: 'rulebook-edition' },
    ],
  },
  {
    id: 'shootout', name: 'Shootout', de: 'Penaltyschießen', department: 'studies', cls: 'R',
    definition: 'A series of alternate penalty-shot attempts that decides a game still tied after overtime. The NHL gives each team three shots before sudden death; the IIHF begins with five different shooters per team.',
    rules: ['nhl.shootout.format', 'iihf.shootout.format', 'diff.overtime'],
    relations: [
      { type: 'related-to', to: 'overtime' },
      { type: 'related-to', to: 'penalty-shot' },
      { type: 'related-to', to: 'game-structure' },
    ],
  },
  {
    id: 'goal-scored', name: 'Goal', de: 'Tor', department: 'studies', cls: 'R',
    definition: 'A goal is scored when the puck is put by an attacker’s stick between the goal posts, below the crossbar and entirely across the goal line. Both codes use the same wording, and every goal is subject to video review.',
    rules: ['nhl.goal.definition', 'iihf.goal.definition', 'nhl.videoReview', 'iihf.videoReview'],
    relations: [
      { type: 'related-to', to: 'goal-line' },
      { type: 'related-to', to: 'coachs-challenge' },
      { type: 'related-to', to: 'puck' },
      { type: 'measured-by', to: 'goals-and-assists' },
    ],
  },
  {
    id: 'puck', name: 'Puck', de: 'Puck', department: 'studies', cls: 'R',
    definition: 'The disc the game is played with: 1 in thick and 3 in across, weighing 5.5 to 6 oz, in the NHL book; 2.5 cm thick and 7.6 cm across, weighing 156 g to 170 g, in the IIHF book.',
    rules: ['nhl.puck.thickness', 'nhl.puck.diameter', 'nhl.puck.weight', 'iihf.puck.thickness', 'iihf.puck.diameter', 'iihf.puck.weight'],
    relations: [
      { type: 'related-to', to: 'goal-scored' },
      { type: 'related-to', to: 'possession' },
    ],
  },
  {
    id: 'international-ice', name: 'International ice', de: 'Internationale Eisfläche', deCoined: true, department: 'studies', cls: 'R',
    definition: 'The sheet of the IIHF book: 60 m long and, by Rule 1.2, anywhere from 26 m to 30 m wide. The familiar “60 by 30” is the widest sheet the rule permits, not the only one.',
    rules: ['iihf.rink.length', 'iihf.rink.width', 'diff.rinkSize'],
    relations: [
      { type: 'instance-of', to: 'rink' },
      { type: 'related-to', to: 'rulebook-edition' },
      { type: 'related-to', to: 'width-and-depth' },
    ],
  },
  {
    id: 'rulebook-edition', name: 'Rulebook edition', de: 'Regelbuchausgabe', deCoined: true, department: 'studies', cls: 'F',
    definition: 'A rule is a statement of one code in one edition. The NHL 2026-27 and IIHF 2026/27 books agree on much and differ on rink size, overtime, ejections and points, and both have changed over time; a careful reader also separates what a rule’s text states from what only its diagrams show.',
    rules: ['diff.rinkSize', 'diff.overtime', 'diff.matchPenaltyAndEjections', 'history.rules2005'],
    relations: [
      { type: 'related-to', to: 'rink' },
      { type: 'related-to', to: 'international-ice' },
      { type: 'related-to', to: 'source-criticism' },
    ],
  },
  {
    id: 'coachs-challenge', name: 'Coach’s challenge', de: 'Trainer-Challenge', deCoined: true, department: 'studies', cls: 'R',
    definition: 'A coach’s request for video review of a narrow set of decisions: goal or no-goal situations and the delay-of-game penalty for the puck over the glass. A failed challenge is penalised with a minor (NHL) or bench minor (IIHF).',
    rules: ['nhl.coachsChallenge', 'iihf.coachsChallenge'],
    relations: [
      { type: 'related-to', to: 'offside' },
      { type: 'related-to', to: 'goal-scored' },
      { type: 'related-to', to: 'minor-penalty' },
    ],
  },
  {
    id: 'leading-edge', name: 'Leading edge and plane', de: 'Vorderkante und Ebene', deCoined: true, department: 'studies', cls: 'R',
    definition: 'The edge of the blue line that the puck must completely cross to be in the attacking zone, and the vertical plane of that edge, which decides a player’s own side of the line (Rule 83.1, both codes): a skate that has not broken the plane keeps him on-side. The NHL book has no general sentence assigning a line to a zone; each law names its own test.',
    rules: ['nhl.offside.definition', 'nhl.offside.leadingEdge', 'iihf.offside.definition', 'history.offsidePlane2020'],
    relations: [
      { type: 'prerequisite-of', to: 'offside' },
      { type: 'related-to', to: 'blue-line' },
    ],
  },
  {
    id: 'forward-pass', name: 'Forward pass', de: 'Vorwärtspass', department: 'studies', cls: 'F',
    definition: 'A pass toward the opponents’ goal. The NHL allowed it in stages: in the neutral zone from 1918-19, in the defending zone from 1927-28, into the attacking zone (receiver in the neutral zone) from 1928-29, and inside all three zones, though not across a blue line, from 1929-30 — a change followed within the season by the forerunner of the offside law.',
    rules: ['history.blueLines1918', 'history.forwardPass', 'history.forwardPass1928', 'history.offside1929'],
    relations: [
      { type: 'prerequisite-of', to: 'offside' },
      { type: 'related-to', to: 'passing-lane' },
      { type: 'related-to', to: 'rule-change-experiment' },
    ],
  },
  {
    id: 'coincidental-penalties', name: 'Coincidental penalties', de: 'Gleichzeitige Strafen', department: 'studies', cls: 'R',
    definition: 'Penalties assessed to both teams at the same stoppage (Rule 19, both codes). Equal penalties are cancelled against each other with immediate substitution, so strength is unchanged; in the NHL a single minor to one player of each team, with no other penalties running, is served without substitution and gives four against four.',
    rules: ['nhl.penalty.coincidental', 'iihf.penalty.coincidental'],
    relations: [
      { type: 'instance-of', to: 'minor-penalty' },
      { type: 'related-to', to: 'strength-state' },
    ],
  },
  {
    id: 'extra-attacker', name: 'Extra attacker', de: 'Zusätzlicher Feldspieler', department: 'studies', cls: 'R',
    definition: 'A skater substituted for the goalkeeper, without the goalkeeper’s privileges (NHL Rule 5.3; IIHF, also in overtime). It raises a team to six skaters at the price of an empty goal; in NHL regular-season overtime a team that loses while its goalkeeper is off forfeits the point gained for the tie, unless he was pulled on a delayed penalty (Rule 84.2).',
    rules: ['nhl.goalkeeper.pulled', 'iihf.goalkeeper.pulled', 'nhl.overtime.extraAttacker'],
    relations: [
      { type: 'related-to', to: 'strength-state' },
      { type: 'related-to', to: 'numerical-advantage' },
      { type: 'related-to', to: 'overtime' },
    ],
  },
  {
    id: 'rule-change-experiment', name: 'Rule change as natural experiment', de: 'Regeländerung als natürliches Experiment', deCoined: true, department: 'studies', cls: 'I',
    definition: 'Reading a dated rule change as a before-and-after comparison. Its force as evidence depends on isolation: a single change, such as the NHL forward-pass rules of 1929-30, can be read; a package of simultaneous changes, such as the NHL’s 2005-06 rules, cannot be separated into its parts. It remains a comparison, not a controlled experiment.',
    rules: ['history.offside1929', 'history.rules2005'],
    relations: [
      { type: 'related-to', to: 'correlation-and-causation' },
      { type: 'related-to', to: 'rulebook-edition' },
      { type: 'related-to', to: 'source-criticism' },
    ],
  },
  {
    id: 'rules-history', name: 'History of the rules', de: 'Regelgeschichte', department: 'studies', cls: 'F',
    definition: 'The dated sequence of changes by which the rulebooks reached their present form — for the NHL, among others, the blue lines of 1918-19, forward passing into the attacking zone from 1928-29, the centre red line of 1943-44 and its removal for two-line passes in 2005-06, the minor that ends on a goal from 1956-57 and three-on-three overtime from 2015-16. Each date is taught as a verified fact and kept apart from any reading of why the change was made or what it caused.',
    rules: ['history.blueLines1918', 'history.forwardPass1928', 'history.centreRedLine', 'history.twoLinePassRemoved', 'history.minorEndsOnGoal1956', 'history.overtime3on3', 'history.rules2005'],
    relations: [
      { type: 'prerequisite-of', to: 'rule-change-experiment' },
      { type: 'related-to', to: 'rulebook-edition' },
    ],
  },
  {
    id: 'on-ice-officials', name: 'On-ice and off-ice officials', de: 'Schiedsrichter und Linienrichter', deCoined: true, department: 'studies', cls: 'R',
    definition: 'The people who run a game. On the ice the NHL rules provide for Referees, who signal and call penalties, and Linespersons, who judge offside and icing; the rules imply a crew of two of each without a sentence that states the number. Off the ice the In-Arena Scorer, Game Timekeeper, Penalty Timekeeper, Real Time Scorers and Video Goal Judge keep the record and the clock.',
    rules: ['nhl.officials.onIce', 'nhl.officials.offIce', 'nhl.signals', 'nhl.delayedPenalty', 'nhl.icing.hybrid'],
    relations: [
      { type: 'related-to', to: 'delayed-penalty' },
      { type: 'related-to', to: 'game-structure' },
    ],
  },
  {
    id: 'delayed-penalty', name: 'Delayed penalty', de: 'angezeigte Strafe', deCoined: true, department: 'studies', cls: 'R',
    definition: 'When the team without the puck commits a foul, the Referee raises an arm and lets play go on; the whistle blows when the offending team gains control of the puck.',
    rules: ['nhl.delayedPenalty', 'nhl.signals'],
    relations: [
      { type: 'related-to', to: 'minor-penalty' },
      { type: 'related-to', to: 'extra-attacker' },
    ],
  },
  {
    id: 'game-sheet', name: 'Game sheet', de: 'Spielberichtsbogen', deCoined: true, department: 'studies', cls: 'R',
    definition: 'The official record of a game kept by the off-ice officials: goals with up to two assists each, penalties with their minutes, and the times at which they occurred. Shots, hits and time on ice are recorded by real-time scorers; the rules name the roles but do not define a shot on goal.',
    rules: ['nhl.officials.offIce', 'nhl.assists'],
    relations: [
      { type: 'related-to', to: 'goals-and-assists' },
      { type: 'related-to', to: 'shot-on-goal' },
      { type: 'related-to', to: 'time-on-ice' },
    ],
  },
];
