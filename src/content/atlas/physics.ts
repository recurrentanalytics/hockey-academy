import type { Concept } from '../schema.ts';

/**
 * Physics of ice, puck and blade (SSP 201). Merged from the sibling build's PHY 101 glossary by meaning;
 * its "reaction-budget" was already in the Atlas (goaltending.ts) and is reused, not duplicated.
 * Definitions follow the Library's records, not the sibling's wording.
 */
export const concepts: Concept[] = [
  {
    id: 'ice-friction', name: 'Ice friction', de: 'Eisreibung', department: 'science', cls: 'E',
    definition: 'The resistance to sliding on ice, expressed as the coefficient of kinetic friction μ: friction force divided by the force pressing the bodies together. The measured values for skate blades are below one per cent — 0.0046 and 0.0059 for speed skates on the straights and in the curves, 0.0071 for a hockey blade on a sled — each under its own conditions of blade, speed, load and temperature. No coefficient for a puck on ice is verified in the Library.',
    sources: ['dekoning-1992-ice-friction-speed-skating', 'federolf-2008-ice-friction-flared-blades', 'weber-2018-molecular-insight-slipperiness-ice'],
    relations: [
      { type: 'related-to', to: 'pressure-melting' },
      { type: 'prerequisite-of', to: 'centripetal-force' },
    ],
  },
  {
    id: 'pressure-melting', name: 'Pressure melting', de: 'Druckschmelzen', department: 'science', cls: 'E',
    definition: 'The lowering of the melting point of ice under pressure, long taught as the reason ice is slippery. The effect is real but small: the pressure under a skate lowers the melting point by only a few degrees (Joly’s 1886 figure, as a 2005 review reports it, is −3.5 °C), which is not enough at the temperatures hockey ice is kept. Frictional heating and a liquid-like surface layer are the explanations the review sets beside it.',
    sources: ['rosenberg-2005-why-is-ice-slippery'],
    relations: [{ type: 'related-to', to: 'ice-friction' }],
  },
  {
    id: 'skating-speed', name: 'Skating speed', de: 'Laufgeschwindigkeit', department: 'science', cls: 'E',
    definition: 'The speed of a skater over the ice. The verified figures are sprint-test values for stated samples — a peak of 8.96 ± 0.44 m/s for high-calibre men and 8.02 ± 0.36 m/s for women over 30 m, and 8.1 m/s pooled across 60 studies of mixed ages and levels — not speeds recorded in games.',
    sources: ['budarick-2020-skating-sprints-run-to-glide', 'stastny-2023-sprint-reference-values'],
    relations: [
      { type: 'related-to', to: 'sample-and-population' },
      { type: 'prerequisite-of', to: 'lean-angle' },
    ],
  },
  {
    id: 'drag', name: 'Drag', de: 'Luftwiderstand', department: 'science', cls: 'M',
    definition: 'The force of the air against the direction of motion, modelled for a blunt body as ½·ρ·C_d·A·v². For a puck it defines a drag length ℓ = 2m/(ρ·C_d·A), over which speed falls to 1/e. No drag coefficient of a puck is verified in the Library, so C_d is an adjustable assumption; for any value from 0.3 to 1.2, ℓ is more than a hundred metres for a puck flying rim first.',
    rules: ['nhl.puck.diameter', 'nhl.puck.thickness', 'nhl.puck.weight'],
    relations: [
      { type: 'prerequisite-of', to: 'puck-flight' },
      { type: 'related-to', to: 'measurement-vs-model' },
    ],
  },
  {
    id: 'puck-flight', name: 'Puck flight', de: 'Puckflug', deCoined: true, department: 'science', cls: 'M',
    definition: 'The motion of a puck after it leaves the blade, under gravity and the forces of the air. Over rink distances the time of flight is close to distance divided by speed, and gravity displaces the puck far more than drag delays it: a shot at 30 m/s drops 0.55 m below its launch line over 10 m. A thesis model driven by measured launch conditions reproduced shot trajectories over 6 and 10 m to within 5 cm (abstract).',
    sources: ['manning-2020-puck-flight-thesis'],
    relations: [
      { type: 'prerequisite-of', to: 'reaction-budget' },
      { type: 'related-to', to: 'shot-speed' },
    ],
  },
  {
    id: 'shot-speed', name: 'Shot speed', de: 'Schussgeschwindigkeit', department: 'science', cls: 'E',
    definition: 'The speed of the puck as it leaves the blade. The verified values are peak speeds of stationary shots by small laboratory samples — 30.0 ± 2.6 m/s for the slap shots of ten male college players, 33.3 m/s for four elite men — with slap shots faster than wrist shots. The Library holds no verified shot speed from games.',
    sources: ['wu-2002-slap-wrist-shots-thesis', 'villasenor-2006-recoil-stick-slap-shot'],
    relations: [
      { type: 'prerequisite-of', to: 'reaction-budget' },
      { type: 'related-to', to: 'stick-flex' },
      { type: 'related-to', to: 'sample-and-population' },
    ],
  },
  {
    id: 'centripetal-force', name: 'Centripetal force', de: 'Zentripetalkraft', department: 'science', cls: 'M',
    definition: 'The net force toward the centre that keeps a body on a circular path, m·v²/r. It is not an extra force but whatever real force does the job; for a turning skater, the sideways push of the ice on the blade’s edge, which in a tight, fast turn is of the order of body weight.',
    relations: [{ type: 'prerequisite-of', to: 'lean-angle' }],
  },
  {
    id: 'lean-angle', name: 'Lean angle', de: 'Kurvenlage', department: 'science', cls: 'M',
    definition: 'The angle from the vertical of the line joining a turning skater’s blade to the centre of mass. In a steady turn on level ice tan θ = v²/(r·g), independent of mass: the lean at which the resultant of the ice’s upward and sideways forces passes through the centre of mass. On a face-off circle (r = 15 ft) at 6 m/s it is 38.8°.',
    rules: ['nhl.faceoff.circle.radius'],
    relations: [{ type: 'instance-of', to: 'centripetal-force' }],
  },
  {
    id: 'stick-flex', name: 'Stick flex', de: 'Schlägerbiegung (Flex)', department: 'science', cls: 'M',
    definition: 'The bending of the stick’s shaft during a shot, modelled as a spring that stores ½·k·x² and returns part of it to the puck. Laboratory studies measured bend, recoil timing and blade–puck contact time; no stiffness or deflection of a hockey stick is verified in the Library, so the model gives proportions, not numbers.',
    sources: ['villasenor-2006-recoil-stick-slap-shot', 'wu-2003-slap-wrist-shots-stick-skill'],
    relations: [
      { type: 'related-to', to: 'shot-speed' },
      { type: 'related-to', to: 'impulse' },
    ],
  },
  {
    id: 'impulse', name: 'Impulse', de: 'Kraftstoß', department: 'science', cls: 'M',
    definition: 'Force multiplied by the time for which it acts; it equals the change of momentum of the body acted on (in German, “Impuls” is the momentum itself). In a collision the impulse is fixed by the masses and the closing speed, and the mean force is that impulse divided by the duration of contact — which is why anything that lengthens the contact lowers the force.',
    relations: [{ type: 'related-to', to: 'stick-flex' }],
  },
  {
    id: 'shot-types', name: 'Wrist, snap and slap shot', de: 'Handgelenk-, Snap- und Schlagschuss', department: 'skills', cls: 'C',
    definition: 'The three principal shots as coaching describes them: the wrist shot swept from the blade without backswing, the snap shot with a short backswing that strikes the ice just behind the puck, the slap shot with a full backswing that bends the shaft against the ice before the blade meets the puck. Release time rises and puck speed rises in that order; laboratory studies found slap shots faster than wrist shots.',
    relations: [
      { type: 'related-to', to: 'shot-speed' },
      { type: 'related-to', to: 'stick-flex' },
    ],
  },
  {
    id: 'blade-contact-time', name: 'Blade–puck contact time', de: 'Kontaktzeit Schaufel–Puck', deCoined: true, department: 'science', cls: 'E',
    definition: 'How long the blade stays on the puck during a shot. In one study of nine men’s slap shots it was 38 ± 9 ms for four elite players and 27 ± 5 ms for five recreational ones, whose pucks were slower although the puck’s acceleration was about the same.',
    sources: ['villasenor-2006-recoil-stick-slap-shot'],
    relations: [
      { type: 'related-to', to: 'impulse' },
      { type: 'related-to', to: 'shot-speed' },
    ],
  },
];
