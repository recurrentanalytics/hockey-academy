import type { Concept } from '../schema.ts';

/** Atlas — the forward stride and the start (course `skating-stride`, SKB 201); edges, turns, balance and stops (`skating-edges`, SKB 202). */
export const concepts: Concept[] = [
  {
    id: 'push-off', name: 'Push-off', de: 'Abstoß', department: 'skills', cls: 'M',
    definition: 'The part of the stride in which the skate drives the skater. A blade glides freely along its length and resists motion across it, so the ice can push on the skater only at right angles to the blade. To be driven forwards, the skater turns the blade outwards by an angle α to the direction of travel; a push F then has a forward part F·sin α and a sideways part F·cos α.',
    relations: [
      { type: 'prerequisite-of', to: 'skating-stride' },
      { type: 'related-to', to: 'ice-friction' },
    ],
  },
  {
    id: 'skating-stride', name: 'Skating stride', de: 'Schlittschuhschritt', deCoined: true, department: 'skills', cls: 'C',
    definition: 'One cycle of forward skating on one leg: a push-off to the side, a glide, and the recovery of the leg under the body for the next stride. The division into these phases is the coaching description; studies measure the stride by its rate, its length, the time on one or two skates and the joint angles, and find that high-calibre players move their joints through a greater range.',
    sources: ['upjohn-2008-3d-kinematics-forward-skating', 'marino-1977-kinematics-skating-velocities'],
    relations: [
      { type: 'measured-by', to: 'stride-rate-and-length' },
      { type: 'measured-by', to: 'support-phases' },
      { type: 'related-to', to: 'skating-start' },
    ],
  },
  {
    id: 'stride-rate-and-length', name: 'Stride rate and stride length', de: 'Schrittfrequenz und Schrittlänge', department: 'skills', cls: 'E',
    definition: 'Speed is stride rate times stride length. In Marino’s film study of ten skaters, stride rate rose with speed while stride length did not change significantly across three speeds; in Upjohn and colleagues’ treadmill study high-calibre players had similar stride rates to low-calibre players but greater stride length.',
    sources: ['marino-1977-kinematics-skating-velocities', 'upjohn-2008-3d-kinematics-forward-skating'],
    relations: [
      { type: 'related-to', to: 'skating-speed' },
    ],
  },
  {
    id: 'support-phases', name: 'Single and double support', de: 'Einbein- und Doppelstützphase', department: 'skills', cls: 'E',
    definition: 'The time a skater spends on one skate (single support) and on both (double support) in each stride. Marino found both shorter at higher speed, double support proportionately more; Renaud and Robbins associated lower double-support times with the faster starts of high-calibre players.',
    sources: ['marino-1977-kinematics-skating-velocities', 'renaud-2017-skate-starts-high-low-calibre'],
    relations: [
      { type: 'related-to', to: 'skating-start' },
    ],
  },
  {
    id: 'skating-start', name: 'Skating start', de: 'Start aus dem Stand', deCoined: true, department: 'skills', cls: 'E',
    definition: 'The first strides from rest, which look more like running than gliding. Marino measured a mean of 1.95 s for the first 6 m (n = 69) and found fast starts associated with high stride rate, forward lean and short single support; acceleration is highest in roughly the first 1.25 s. Later on-ice motion-capture studies compared high- and low-calibre players and men and women.',
    sources: ['topic-skating-acceleration-marino-1983', 'topic-skating-start-acceleration-marino-1979', 'renaud-2017-skate-starts-high-low-calibre', 'shell-2017-skating-start-propulsion'],
    relations: [
      { type: 'related-to', to: 'skating-speed' },
      { type: 'related-to', to: 'push-off' },
    ],
  },
  {
    id: 'skate-edge', name: 'Inside and outside edge', de: 'Innen- und Außenkante', department: 'skills', cls: 'C',
    definition: 'The two edges of a hollow-ground blade: the inside edge toward the other foot, the outside edge away from it. Coaching describes every skill by the edge it uses — the stride’s push from the inside edge, a crossover on the outside edge of the inside skate, a stop on the inside edge of the outside skate. The descriptions come from practice; few have been measured.',
    relations: [
      { type: 'related-to', to: 'push-off' },
      { type: 'related-to', to: 'lean-angle' },
    ],
  },
  {
    id: 'change-of-direction', name: 'Change of direction', de: 'Richtungswechsel', department: 'skills', cls: 'E',
    definition: 'A rapid turn away from the line of travel. In the one force study in the Library — eight players, force transducers in the blade holders, 90° turns — the outside skate applied far more force than the inside skate, whatever the skate model.',
    sources: ['fortier-2014-change-of-direction-skate-forces'],
    relations: [
      { type: 'related-to', to: 'lean-angle' },
      { type: 'related-to', to: 'skate-edge' },
    ],
  },
  {
    id: 'crossover', name: 'Crossover', de: 'Übersetzen', department: 'skills', cls: 'C',
    definition: 'Skating through a curve by repeatedly crossing the outside skate over the inside one, so that both legs keep pushing while the skater turns. A coaching description: the Library’s search found no kinematic or kinetic study of crossovers.',
    relations: [
      { type: 'related-to', to: 'skate-edge' },
      { type: 'related-to', to: 'skating-stride' },
    ],
  },
  {
    id: 'hockey-stop', name: 'Hockey stop', de: 'Hockeystopp', deCoined: true, department: 'skills', cls: 'C',
    definition: 'Stopping by turning both blades across the direction of travel and scraping them sideways while leaning back. By the braking model a constant deceleration a stops a skater from speed v in v²/(2a) with a lean of atan(a/g); no measured deceleration or force of a hockey stop was found.',
    relations: [
      { type: 'related-to', to: 'skate-edge' },
      { type: 'related-to', to: 'measurement-vs-model' },
    ],
  },
  {
    id: 'base-of-support', name: 'Base of support', de: 'Unterstützungsfläche', department: 'skills', cls: 'M',
    definition: 'The region between the contacts of a body with the ground — for a skater, the line between the two blades. A rigid body is balanced while the vertical through its centre of mass falls inside it; a sideways push at centre-of-mass height h tips it at m·g·(margin)/h, so a wider stance and a lower centre of mass both resist a push.',
    relations: [
      { type: 'related-to', to: 'skate-edge' },
    ],
  },
];
