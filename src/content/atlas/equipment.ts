import type { Concept } from '../schema.ts';

/** Atlas — equipment and materials (course `equipment-and-materials`, SKB 220). */
export const concepts: Concept[] = [
  {
    id: 'blade-hollow', name: 'Hollow (skate sharpening)', de: 'Hohlschliff', department: 'skills', cls: 'E',
    definition: 'The concave groove ground along the bottom of a skate blade, given by the radius of the grinding wheel; a smaller radius makes a deeper hollow and sharper edges. In one test friction rose as the radius fell and a 3.18 mm hollow impeded players, while between 9.53 and 22.23 mm the effect differed from player to player — and players could not reliably tell the hollows apart.',
    sources: ['federolf-2010-skate-sharpening-agility', 'morrison-2005-blade-hollow-oxygen-consumption'],
    relations: [
      { type: 'related-to', to: 'skate-edge' },
      { type: 'related-to', to: 'ice-friction' },
    ],
  },
  {
    id: 'blade-profile', name: 'Blade profile', de: 'Kufenprofil', department: 'skills', cls: 'E',
    definition: 'The curve of a skate blade along its length, seen from the side (its radius of contour). Manufacturers offer many; in 26 elite players four profiles changed neither times, joint angles nor perception, while preferences varied widely.',
    sources: ['holman-2024-blade-profile-thesis', 'ertekin-2026-blade-roc-backward-skating-thesis'],
    relations: [
      { type: 'related-to', to: 'blade-hollow' },
      { type: 'related-to', to: 'base-of-support' },
    ],
  },
  {
    id: 'coefficient-of-restitution', name: 'Coefficient of restitution', de: 'Stoßzahl', department: 'skills', cls: 'K',
    definition: 'The ratio of the speed of separation to the speed of approach in an impact: 1 for a perfectly elastic bounce, 0 for none. For a puck it describes how lively it is off a stick or the boards, and it changes with the puck’s temperature, brand and impact speed.',
    sources: ['bigford-2009-puck-and-stick-characterization', 'deane-shinbrot-2013-puck-temperature-wpi-report'],
    relations: [
      { type: 'related-to', to: 'puck' },
      { type: 'related-to', to: 'impulse' },
    ],
  },
  {
    id: 'impact-attenuation', name: 'Impact attenuation', de: 'Stoßdämpfung', department: 'skills', cls: 'K',
    definition: 'What a helmet, mask or pad does: it lengthens the time of an impact and so lowers the peak acceleration that reaches the body. Tested by dropping a headform or striking it with a puck and measuring the peak in multiples of g; protection can fall with repeated impacts.',
    sources: ['hakim-zadeh-2002-helmet-durability-thesis', 'norman-1980-face-mask-puck-impact', 'emerson-2024-xrd-foam-helmet'],
    relations: [
      { type: 'related-to', to: 'impulse' },
      { type: 'related-to', to: 'equipment-standard' },
    ],
  },
  {
    id: 'cut-resistance', name: 'Cut resistance', de: 'Schnittschutz', department: 'skills', cls: 'R',
    definition: 'How well a material resists being cut by a skate blade, rated on a scale such as the ANSI/ISEA cut levels. The NHL requires at least A5 neck protection for players with no NHL games from 2026-27; the IIHF requires a neck laceration protector for all players.',
    rules: ['nhl.equip.neckProtection', 'iihf.equip.neckLaceration'],
    sources: ['loyd-2015-neck-guard-cut-resistance'],
    relations: [
      { type: 'related-to', to: 'equipment-standard' },
    ],
  },
  {
    id: 'equipment-standard', name: 'Equipment standard', de: 'Ausrüstungsnorm', department: 'skills', cls: 'I',
    definition: 'A test a product must pass before a league or federation allows it: a drop height, a puck speed, a cutting force. A standard sets a threshold, not the best possible protection — tests have found products that passed and still performed poorly beyond the conditions tested.',
    sources: ['hakim-zadeh-2002-helmet-durability-thesis', 'norman-1980-face-mask-puck-impact'],
    rules: ['nhl.equip.helmet', 'para.equip.fullFaceMask'],
    relations: [
      { type: 'related-to', to: 'regulation-vs-convention' },
    ],
  },
];
