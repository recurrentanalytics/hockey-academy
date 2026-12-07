import type { Concept } from '../schema.ts';

/** Atlas — the history of equipment (course `equipment-evolution`, HST 720). */
export const concepts: Concept[] = [
  {
    id: 'curved-blade', name: 'Curved blade', de: 'Gebogene Kelle', deCoined: true, department: 'studies', cls: 'F',
    definition: 'A stick blade bent along its length. Curves spread through the NHL in the 1960s — by February 1969 more than half the players used them — and the league then limited the curve: today to three-quarters of an inch (NHL) or 1.9 cm (IIHF). Who bent the first blade is disputed.',
    rules: ['equip.curvedBlade.origin', 'equip.curvedBlade.spread1969', 'equip.curvedBlade.firstLimit', 'nhl.stick.bladeCurve', 'iihf.stick.bladeCurve'],
    relations: [
      { type: 'related-to', to: 'rules-history' },
      { type: 'related-to', to: 'shot-types' },
    ],
  },
  {
    id: 'grandfather-clause', name: 'Grandfather clause', de: 'Bestandsschutzregel', deCoined: true, department: 'studies', cls: 'F',
    definition: 'A rule that applies only to those who join after it is made, leaving players already in the league exempt. The NHL introduced helmets (1979), visors (2013-14) and cut-resistant neck protection (2026-27) this way, so that each took years to become universal.',
    rules: ['history.helmetsMandatory1979', 'equip.visors.nhl2013', 'equip.neckGuard.nhl2026'],
    relations: [
      { type: 'related-to', to: 'rules-history' },
      { type: 'related-to', to: 'equipment-standard' },
    ],
  },
  {
    id: 'goaltender-equipment-limits', name: 'Goaltender equipment limits', de: 'Maße der Torhüterausrüstung', deCoined: true, department: 'studies', cls: 'R',
    definition: 'The maximum sizes of a goaltender’s pads, gloves, blocker, chest and arm protector and stick. Since 2005-06 the NHL has cut them several times and tied some to each goaltender’s body: a leg pad at most 11 in wide, its height from the goaltender’s own leg measurements (Rule 11.2).',
    rules: ['nhl.equip.legPadWidth', 'nhl.equip.legPadHeight', 'nhl.equip.chestArm', 'equip.goalieGear.nhl2005', 'iihf.equip.legGuardWidth'],
    relations: [
      { type: 'related-to', to: 'goaltender' },
      { type: 'related-to', to: 'net-coverage' },
    ],
  },
];
