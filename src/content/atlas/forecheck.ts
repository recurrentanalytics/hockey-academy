/**
 * Atlas — forechecking and breakouts (course TAC 302 `forechecking`).
 * Every concept here is a coaching convention (C): widely taught, not experimentally compared.
 * The `counters` relations record what coaches teach about pairings; they are not findings.
 */
import type { Concept } from '../schema.ts';

export const concepts: Concept[] = [
  {
    id: 'team-play-system', name: 'Team play system', de: 'Spielsystem', department: 'tactics', cls: 'C',
    sources: ['hockeycanada-2022-coach1-key-teaching-points'],
    definition: 'In Hockey Canada’s terms, a pattern of play in which the movement of all players is integrated in a coordinated fashion to reach an offensive or defensive objective — for example a 2-1-2 forechecking system. It sits between team tactics (actions of two or more players) and strategy (the selection of systems). Read as the Academy reads it, a system is a set of answers given in advance to who goes, who stays and where.',
    relations: [
      { type: 'related-to', to: 'forecheck' },
      { type: 'related-to', to: 'breakout' },
      { type: 'related-to', to: 'convention-vs-evidence' },
    ],
  },
  {
    id: 'forecheck', name: 'Forecheck', de: 'Forechecking', department: 'tactics', cls: 'C',
    definition: 'Pressure applied by the team without the puck in the opponent’s end — or, in its neutral-zone forms, between the blue lines — in order to recover the puck far from its own goal or to deny the opponent a controlled exit.',
    relations: [
      { type: 'counters', to: 'breakout' },
      { type: 'instance-of', to: 'pressure' },
      { type: 'related-to', to: 'dump-and-chase' },
      { type: 'related-to', to: 'backcheck' },
    ],
  },
  {
    id: 'forechecker-roles', name: 'Forechecker roles (F1, F2, F3)', de: 'Rollen im Forechecking (F1, F2, F3)', deCoined: true, department: 'tactics', cls: 'C',
    definition: 'The three forwards named by order of arrival, not by position: F1 pressures the puck carrier on an angle, F2 takes away the nearest outlet or collects the loose puck, F3 stays high in the middle as support and as the first player back.',
    relations: [
      { type: 'prerequisite-of', to: 'forecheck-1-2-2' },
      { type: 'prerequisite-of', to: 'forecheck-2-1-2' },
      { type: 'related-to', to: 'angling' },
      { type: 'related-to', to: 'backcheck' },
    ],
  },
  {
    id: 'forecheck-1-2-2', name: '1-2-2 forecheck', de: '1-2-2-Forechecking', department: 'tactics', cls: 'C',
    definition: 'A forecheck with one forward on the puck, two forwards a layer higher towards the walls and the middle, and two defencemen behind them. It puts little pressure on the first touch and contests the second pass with four players above the puck.',
    relations: [
      { type: 'instance-of', to: 'forecheck' },
      { type: 'counters', to: 'breakout-up' },
      { type: 'related-to', to: 'neutral-zone-trap' },
      { type: 'related-to', to: 'forecheck-2-1-2' },
    ],
  },
  {
    id: 'forecheck-2-1-2', name: '2-1-2 forecheck', de: '2-1-2-Forechecking', department: 'tactics', cls: 'C',
    definition: 'A forecheck with two forwards deep — one on the puck, one on the nearest escape — a third high in the middle, and two defencemen ready to pinch on the walls. It buys pressure on the first pass at the price of having only three players above the puck when the deep pair is beaten.',
    relations: [
      { type: 'instance-of', to: 'forecheck' },
      { type: 'counters', to: 'breakout-over' },
      { type: 'counters', to: 'breakout-wheel' },
      { type: 'related-to', to: 'pinch' },
    ],
  },
  {
    id: 'neutral-zone-trap', name: 'Neutral-zone trap', de: 'Falle in der neutralen Zone', deCoined: true, department: 'tactics', cls: 'C',
    definition: 'A forecheck moved back to the neutral zone: no pressure deep, one forward steering the breakout towards one wall, and the other skaters waiting across the neutral zone to close on the carrier there. Its 1-3-1 form sets one forward, three across and one defenceman behind.',
    relations: [
      { type: 'instance-of', to: 'forecheck' },
      { type: 'counters', to: 'controlled-entry' },
      { type: 'related-to', to: 'icing' },
      { type: 'related-to', to: 'left-wing-lock' },
    ],
  },
  {
    id: 'left-wing-lock', name: 'Left-wing lock', de: 'Left-Wing-Lock', department: 'tactics', cls: 'C',
    definition: 'A structure in which, when the puck is lost, one forward (by name the left winger) drops back level with the two defencemen to form a line of three, while the other two forwards forecheck.',
    relations: [
      { type: 'instance-of', to: 'forecheck' },
      { type: 'related-to', to: 'neutral-zone-trap' },
      { type: 'related-to', to: 'odd-man-rush' },
    ],
  },
  {
    id: 'breakout', name: 'Breakout', de: 'Spielaufbau (Breakout)', department: 'tactics', cls: 'C',
    definition: 'The organised exit of a team from its own end with the puck: a retrieving defenceman, his partner, a centre in low support and wingers on the walls, choosing among a small set of named options according to where the forecheckers are. Each first option is an outlet: a pass to a particular team-mate in a particular place, a carry or a rim. An outlet exists only if a supporting player has made it available, and survives only if its margin against the forecheck stays positive.',
    relations: [
      { type: 'counters', to: 'forecheck' },
      { type: 'related-to', to: 'support' },
      { type: 'related-to', to: 'transition' },
      { type: 'related-to', to: 'passing-lane' },
    ],
  },
  {
    id: 'breakout-up', name: 'Breakout: up', de: 'Breakout: up (Pass an die Bande)', deCoined: true, department: 'tactics', cls: 'C',
    definition: 'The defenceman passes up the strong-side wall to the winger, who moves the puck to the centre arriving underneath with speed.',
    relations: [
      { type: 'instance-of', to: 'breakout' },
      { type: 'related-to', to: 'half-wall' },
      { type: 'related-to', to: 'winger' },
    ],
  },
  {
    id: 'breakout-over', name: 'Breakout: over', de: 'Breakout: over (Querpass hinter dem Tor)', deCoined: true, department: 'tactics', cls: 'C',
    definition: 'The retrieving defenceman passes behind the net to his partner (defence to defence), who starts the exit on the far side, away from the first forechecker.',
    relations: [
      { type: 'instance-of', to: 'breakout' },
      { type: 'counters', to: 'forecheck-1-2-2' },
      { type: 'related-to', to: 'defenceman' },
    ],
  },
  {
    id: 'breakout-wheel', name: 'Breakout: wheel', de: 'Breakout: wheel (ums Tor laufen)', deCoined: true, department: 'tactics', cls: 'C',
    definition: 'The retrieving defenceman keeps the puck, skates behind his own net and up the far side, using the net as a screen against the forechecker who follows.',
    relations: [
      { type: 'instance-of', to: 'breakout' },
      { type: 'counters', to: 'forecheck-1-2-2' },
      { type: 'related-to', to: 'breakout-reverse' },
    ],
  },
  {
    id: 'breakout-reverse', name: 'Breakout: reverse', de: 'Breakout: reverse (Rückgabe gegen die Laufrichtung)', deCoined: true, department: 'tactics', cls: 'C',
    definition: 'The defenceman carries behind the net to draw the chasing forechecker with him, then leaves the puck back the way he came for a teammate: the puck goes where the chaser’s momentum makes him slowest to return.',
    relations: [
      { type: 'instance-of', to: 'breakout' },
      { type: 'counters', to: 'forecheck-2-1-2' },
      { type: 'related-to', to: 'time-to-intercept' },
    ],
  },
  {
    id: 'rim', name: 'Rim', de: 'Rim (Puck um die Bande)', deCoined: true, department: 'tactics', cls: 'C',
    definition: 'Sending the puck hard around the boards behind the net to the far wall, as a breakout under pressure or as a dump-in. The puck follows the curve of the boards, not a straight lane.',
    relations: [
      { type: 'instance-of', to: 'breakout' },
      { type: 'related-to', to: 'half-wall' },
      { type: 'related-to', to: 'goalkeeper-restricted-area' },
    ],
  },
  {
    id: 'pinch', name: 'Pinch', de: 'Pinch (Verteidiger rückt an der Bande vor)', deCoined: true, department: 'tactics', cls: 'C',
    definition: 'A defenceman of the forechecking team leaving the offensive blue line to challenge down the wall for the puck or the winger receiving it. Coaches teach it only when a forward is above to cover, because a failed pinch leaves the ice behind it open.',
    relations: [
      { type: 'counters', to: 'breakout-up' },
      { type: 'counters', to: 'rim' },
      { type: 'related-to', to: 'odd-man-rush' },
      { type: 'related-to', to: 'forechecker-roles' },
    ],
  },
  {
    id: 'dump-and-chase', name: 'Dump and chase', de: 'Einschießen und Nachsetzen', deCoined: true, department: 'tactics', cls: 'C',
    definition: 'Entering the attacking zone by shooting the puck in ahead of the attackers and racing to recover it: possession is given up for territory, and the forecheck begins.',
    relations: [
      { type: 'prerequisite-of', to: 'forecheck' },
      { type: 'counters', to: 'neutral-zone-trap' },
      { type: 'measured-by', to: 'zone-entry-data' },
      { type: 'related-to', to: 'icing' },
    ],
  },
  {
    id: 'controlled-entry', name: 'Controlled entry', de: 'Kontrollierter Zoneneintritt', deCoined: true, department: 'tactics', cls: 'C',
    definition: 'Entering the attacking zone with possession: the puck crosses the blue line on a stick (carried, or passed to a player who is onside).',
    relations: [
      { type: 'measured-by', to: 'zone-entry-data' },
      { type: 'related-to', to: 'offside' },
      { type: 'related-to', to: 'possession' },
      { type: 'related-to', to: 'dump-and-chase' },
    ],
  },
  {
    id: 'backcheck', name: 'Backcheck', de: 'Backchecking', department: 'tactics', cls: 'C',
    definition: 'The return of the forwards towards their own end after the puck is lost, through the middle, to pick up attackers without the puck and restore numbers behind it.',
    relations: [
      { type: 'counters', to: 'odd-man-rush' },
      { type: 'related-to', to: 'transition' },
      { type: 'related-to', to: 'forechecker-roles' },
      { type: 'related-to', to: 'gap-control' },
    ],
  },
  {
    id: 'structure-tradeoff', name: 'Structure trade-off', de: 'Zielkonflikt der Aufstellung', deCoined: true, department: 'tactics', cls: 'I',
    definition: 'The principle that every team structure concedes something, because five skaters can contest only a fraction of a zone at once — about an eighth of an end zone within one second under the Academy’s default skater model. A structure is best described by what it takes away and what it leaves; which concession is cheapest depends on the opponent’s speeds and skills.',
    relations: [
      { type: 'related-to', to: 'forecheck' },
      { type: 'related-to', to: 'pressure' },
      { type: 'related-to', to: 'team-play-system' },
    ],
  },
  {
    id: 'zone-entry', name: 'Zone entry', de: 'Zoneneintritt', deCoined: true, department: 'tactics', cls: 'C',
    definition: 'The passage of the puck across the blue line into the attacking zone, either in possession (a carry-in, the controlled entry) or shot in and chased (a dump-in). Because the puck must cross before the attackers, the off-side rule shapes every entry.',
    rules: ['nhl.offside.definition', 'iihf.offside.definition'],
    relations: [
      { type: 'related-to', to: 'controlled-entry' },
      { type: 'related-to', to: 'dump-and-chase' },
      { type: 'measured-by', to: 'zone-entry-data' },
      { type: 'related-to', to: 'offside' },
    ],
  },
];
