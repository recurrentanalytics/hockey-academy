/**
 * Atlas — positions and the structure of a game (course GIA 101 "Positions and Game Structure").
 * Position names and ice geography are coaching convention (C); what the rulebooks fix is cited (R);
 * measurements of shifts are reported only from the verified studies, with their samples (E).
 */
import type { Concept } from '../schema.ts';

export const concepts: Concept[] = [
  {
    id: 'centre', name: 'Centre', de: 'Mittelstürmer', department: 'intelligence', cls: 'C',
    definition: 'The forward who by convention plays the middle lane of the ice, takes the face-offs and supports the defencemen low in the defensive zone. Of the three forwards he usually has the largest area of responsibility.',
    relations: [
      { type: 'related-to', to: 'winger' },
      { type: 'related-to', to: 'face-off' },
      { type: 'related-to', to: 'line-combinations' },
      { type: 'related-to', to: 'support' },
    ],
  },
  {
    id: 'winger', name: 'Winger', de: 'Flügelstürmer', department: 'intelligence', cls: 'C',
    definition: 'One of the two forwards who by convention play the outside lanes, left and right. In the defensive zone a winger guards the slot and the opposing point on his side; on the breakout he is the outlet on the boards.',
    relations: [
      { type: 'related-to', to: 'centre' },
      { type: 'related-to', to: 'half-wall' },
      { type: 'related-to', to: 'handedness' },
      { type: 'related-to', to: 'breakout' },
    ],
  },
  {
    id: 'defenceman', name: 'Defenceman', de: 'Verteidiger', department: 'intelligence', cls: 'C',
    definition: 'One of the two skaters who by convention play behind the forwards: nearest their own goal when defending, at the points when attacking. The rulebooks’ composition rules count only skaters and goalkeepers; the split into forwards and defencemen is convention.',
    rules: ['nhl.team.dressedPlayers', 'iihf.team.dressedPlayers'],
    relations: [
      { type: 'related-to', to: 'point' },
      { type: 'related-to', to: 'net-front' },
      { type: 'related-to', to: 'gap-control' },
      { type: 'related-to', to: 'breakout' },
    ],
  },
  {
    id: 'goaltender', name: 'Goaltender', de: 'Torhüter', department: 'intelligence', cls: 'R',
    definition: 'The one player per team to whom the rules give special privileges (“goalkeeper” in the rule texts). A team may have only one on the ice at a time and may remove him for an additional skater, who does not inherit those privileges.',
    rules: ['iihf.team.playersOnIce', 'nhl.goalkeeper.pulled', 'iihf.goalkeeper.pulled'],
    relations: [
      { type: 'related-to', to: 'goal-crease' },
      { type: 'related-to', to: 'goalkeeper-restricted-area' },
      { type: 'related-to', to: 'strength-state' },
      { type: 'measured-by', to: 'save-percentage' },
    ],
  },
  {
    id: 'shift', name: 'Shift', de: 'Einsatz (Shift)', deCoined: true, department: 'intelligence', cls: 'E',
    definition: 'One continuous spell on the ice by a player, from leaving the bench to returning to it. Its measured length depends on the definition and the sample: ten national-team players in one World Championship game averaged 85.7 s including 41.7 s of stoppages, while NHL statistics for a selected group of 73 players in 2020-21 gave about 46 s of time on ice per shift.',
    sources: ['brocherie-2018-locomotor-activities-periods', 'topic-shift-length-lyng-2024-nhl-toi'],
    relations: [
      { type: 'measured-by', to: 'time-on-ice' },
      { type: 'related-to', to: 'line-change' },
      { type: 'related-to', to: 'line-combinations' },
      { type: 'related-to', to: 'measurement-vs-model' },
    ],
  },
  {
    id: 'line-change', name: 'Line change', de: 'Wechsel', department: 'intelligence', cls: 'R',
    definition: 'The substitution of players, at a stoppage or “on the fly” while play continues. On the fly it is legal only if the retiring player is within 5 ft (NHL) or 1.50 m (IIHF) of his bench and out of the play; otherwise the team has too many players on the ice and receives a bench minor.',
    rules: ['nhl.tooManyMen', 'iihf.tooManyMen'],
    relations: [
      { type: 'related-to', to: 'shift' },
      { type: 'related-to', to: 'minor-penalty' },
      { type: 'related-to', to: 'line-combinations' },
      { type: 'related-to', to: 'dump-and-chase' },
    ],
  },
  {
    id: 'line-combinations', name: 'Lines and pairs', de: 'Reihen', department: 'intelligence', cls: 'C',
    definition: 'The standing groups in which a team’s skaters take their shifts: by convention forward lines of three (a centre and two wingers) and defence pairs of two. The rules fix only how many skaters may dress, 18 in the NHL and up to 20 under the IIHF.',
    rules: ['nhl.team.dressedPlayers', 'iihf.team.dressedPlayers', 'diff.rosterSize'],
    relations: [
      { type: 'related-to', to: 'shift' },
      { type: 'related-to', to: 'line-change' },
      { type: 'related-to', to: 'centre' },
      { type: 'related-to', to: 'time-on-ice' },
    ],
  },
  {
    id: 'game-structure', name: 'Game structure', de: 'Spielstruktur', deCoined: true, department: 'intelligence', cls: 'R',
    definition: 'The division of a game by rule: three periods of twenty minutes of actual play separated by intermissions (18 minutes in the NHL, 15 under the IIHF), followed where necessary by overtime and a shootout. Within it play is a sequence of face-offs, continuous play and stoppages.',
    rules: ['nhl.game.periods', 'iihf.game.periods', 'nhl.game.intermission', 'iihf.game.intermission', 'diff.intermission'],
    relations: [
      { type: 'related-to', to: 'overtime' },
      { type: 'related-to', to: 'face-off' },
      { type: 'related-to', to: 'strength-state' },
      { type: 'related-to', to: 'shift' },
    ],
  },
  {
    id: 'strength-state', name: 'Strength state', de: 'Mannschaftsstärke', deCoined: true, department: 'intelligence', cls: 'R',
    definition: 'The number of skaters each team has on the ice at a given moment: five against five, five against four, four against four, three against three and so on. Penalties served without a substitute, the overtime format and the removal of a goalkeeper change it.',
    rules: ['nhl.penalty.minor', 'iihf.penalty.minor', 'nhl.penalty.coincidental', 'nhl.overtime.regularSeason', 'nhl.goalkeeper.pulled'],
    relations: [
      { type: 'prerequisite-of', to: 'power-play' },
      { type: 'prerequisite-of', to: 'penalty-kill' },
      { type: 'related-to', to: 'numerical-advantage' },
      { type: 'related-to', to: 'rate-statistics' },
    ],
  },
  {
    id: 'power-play', name: 'Power play', de: 'Überzahl', department: 'intelligence', cls: 'R',
    definition: 'The situation of a team with more skaters on the ice than its opponent because an opposing player is serving a penalty for which no substitute is permitted. The name is convention; the situation is created by the penalty rules.',
    rules: ['nhl.penalty.minor', 'iihf.penalty.minor', 'nhl.penalty.major', 'iihf.penalty.major'],
    relations: [
      { type: 'instance-of', to: 'strength-state' },
      { type: 'counters', to: 'penalty-kill' },
      { type: 'related-to', to: 'numerical-advantage' },
      { type: 'related-to', to: 'minor-penalty' },
    ],
  },
  {
    id: 'penalty-kill', name: 'Penalty kill', de: 'Unterzahl', department: 'intelligence', cls: 'R',
    definition: 'The situation of the short-handed team while one of its players serves a penalty without a substitute. It is the one situation in which a team may ice the puck without a stoppage.',
    rules: ['nhl.penalty.minor', 'iihf.penalty.minor', 'nhl.icing.shorthandedException', 'iihf.icing.shorthandedException'],
    relations: [
      { type: 'instance-of', to: 'strength-state' },
      { type: 'counters', to: 'power-play' },
      { type: 'related-to', to: 'icing' },
    ],
  },
  {
    id: 'possession', name: 'Possession', de: 'Scheibenbesitz', department: 'intelligence', cls: 'C',
    definition: 'The state in which one team controls the puck. For observation it needs an operational definition, because the puck is often loose or contested and “who has it” is then a judgement of the observer.',
    relations: [
      { type: 'prerequisite-of', to: 'transition' },
      { type: 'measured-by', to: 'shot-attempt' },
      { type: 'related-to', to: 'zone-entry-data' },
      { type: 'related-to', to: 'puck' },
    ],
  },
  {
    id: 'transition', name: 'Transition', de: 'Umschaltspiel', department: 'intelligence', cls: 'C',
    definition: 'The moments after possession changes, in which the team that has won the puck turns from defending to attacking and the team that has lost it does the reverse. Coaches treat it as a phase of play in its own right.',
    relations: [
      { type: 'related-to', to: 'possession' },
      { type: 'related-to', to: 'backcheck' },
      { type: 'related-to', to: 'breakout' },
      { type: 'related-to', to: 'zones' },
    ],
  },
  {
    id: 'slot', name: 'Slot', de: 'Slot', department: 'intelligence', cls: 'C',
    definition: 'The central area of the attacking zone in front of the goal, between the two end-zone face-off circles. Coaches treat it as the most dangerous shooting area and build defensive coverage around denying it.',
    relations: [
      { type: 'related-to', to: 'net-front' },
      { type: 'related-to', to: 'point' },
      { type: 'related-to', to: 'half-wall' },
      { type: 'related-to', to: 'expected-goals' },
    ],
  },
  {
    id: 'point', name: 'Point', de: 'Point (Position an der blauen Linie)', deCoined: true, department: 'intelligence', cls: 'C',
    definition: 'Either of the two positions just inside the attacking blue line, towards the boards, that the attacking team’s defencemen conventionally occupy. From there they keep the puck in the zone and shoot or pass from distance.',
    relations: [
      { type: 'related-to', to: 'defenceman' },
      { type: 'related-to', to: 'blue-line' },
      { type: 'related-to', to: 'slot' },
      { type: 'related-to', to: 'pinch' },
    ],
  },
  {
    id: 'half-wall', name: 'Half-wall', de: 'Halbe Bande (Half-Wall)', deCoined: true, department: 'intelligence', cls: 'C',
    definition: 'The stretch of side boards roughly midway between the goal line and the blue line, about level with the end-zone face-off circle. It is the conventional outlet position of a winger on the breakout and a set-up position on the power play.',
    relations: [
      { type: 'related-to', to: 'winger' },
      { type: 'related-to', to: 'breakout' },
      { type: 'related-to', to: 'slot' },
      { type: 'related-to', to: 'point' },
    ],
  },
  {
    id: 'net-front', name: 'Net-front', de: 'Vor dem Tor (Net-Front)', deCoined: true, department: 'intelligence', cls: 'C',
    definition: 'The ice immediately in front of the goal crease. Attackers stand there to screen the goaltender, deflect shots and reach rebounds; one defender is conventionally assigned to it at all times.',
    relations: [
      { type: 'related-to', to: 'goal-crease' },
      { type: 'related-to', to: 'slot' },
      { type: 'related-to', to: 'defenceman' },
    ],
  },
  {
    id: 'handedness', name: 'Handedness', de: 'Schusshand', department: 'intelligence', cls: 'C',
    definition: 'The side of the body on which a player holds the blade of the stick: a left shot or a right shot. It decides whether the blade is towards the boards or towards the middle on a given side of the ice, and so which passes arrive on the forehand.',
    relations: [
      { type: 'related-to', to: 'winger' },
      { type: 'related-to', to: 'defenceman' },
      { type: 'related-to', to: 'passing-lane' },
    ],
  },
];
