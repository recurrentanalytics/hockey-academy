import type { Concept } from '../schema.ts';

/** Atlas — para ice hockey (course `para-ice-hockey`, HST 711). */
export const concepts: Concept[] = [
  {
    id: 'para-ice-hockey', name: 'Para ice hockey', de: 'Para-Eishockey', department: 'studies', cls: 'F',
    definition: 'Ice hockey played seated on sledges by players with an impairment of the lower body, men and women on the same teams. It follows the IIHF rules with modifications; it was invented in Stockholm in the early 1960s, has been a Paralympic event since 1994, and was called ice sledge hockey until 2016.',
    rules: ['history.paraIceHockey', 'para.rules.iihfBasis', 'para.eligibility.mixedGender'],
    relations: [
      { type: 'related-to', to: 'sledge' },
      { type: 'related-to', to: 'olympic-tournament' },
    ],
  },
  {
    id: 'sledge', name: 'Sledge', de: 'Schlitten', department: 'studies', cls: 'R',
    definition: 'The seat on two blades on which a para ice hockey player sits: a frame at least 80 cm long whose underside is 8.5 to 9.5 cm above the ice — high enough for the puck to pass beneath — with a bucket seat no more than 20 cm above the ice.',
    rules: ['para.equip.frameHeight', 'para.equip.frameLength', 'para.equip.blades', 'para.equip.bucketHeight'],
    relations: [
      { type: 'related-to', to: 'para-ice-hockey' },
      { type: 'related-to', to: 'stick-pick' },
    ],
  },
  {
    id: 'stick-pick', name: 'Pick (para ice hockey stick)', de: 'Spikes am Schläger', deCoined: true, department: 'studies', cls: 'R',
    definition: 'The toothed end of a para ice hockey stick: at least six teeth, none deeper than 4 mm. The picks push the sledge along; a quick turn of the wrist brings the blade to the puck.',
    rules: ['para.equip.picks', 'para.equip.stickLength', 'para.rules.propulsion'],
    relations: [
      { type: 'related-to', to: 'sledge' },
    ],
  },
  {
    id: 'minimum-impairment-criteria', name: 'Minimum impairment criteria', de: 'Mindestbehinderungskriterien', deCoined: true, department: 'studies', cls: 'R',
    definition: 'The thresholds a lower-body impairment must reach for a player to be eligible: for example an amputation through one ankle, a loss of 10 points of muscle power in both legs, a stiffened ankle, or one leg at least 7 cm shorter. Para ice hockey has a single sport class: every eligible player is in it.',
    rules: ['para.classification.oneSportClass', 'para.classification.mic.limbDeficiency', 'para.classification.mic.musclePower', 'para.classification.mic.rangeOfMotion', 'para.classification.mic.legLength'],
    relations: [
      { type: 'related-to', to: 'para-ice-hockey' },
      { type: 'related-to', to: 'operational-definition' },
    ],
  },
  {
    id: 'teeing', name: 'Teeing', de: 'Teeing', deCoined: true, department: 'studies', cls: 'R',
    definition: 'A foul of para ice hockey alone: driving the front of one’s sledge straight into an opponent, or into the goalkeeper in the crease. It is penalised with a minor, a major and game misconduct, or a match penalty.',
    rules: ['para.rules.teeing'],
    relations: [
      { type: 'related-to', to: 'minor-penalty' },
      { type: 'related-to', to: 'body-check' },
    ],
  },
  {
    id: 'injury-rate', name: 'Injury rate', de: 'Verletzungsrate', department: 'studies', cls: 'M',
    definition: 'Injuries counted per unit of exposure, usually per 1,000 athlete-exposures (one player in one game or practice). A rate, unlike a count, lets groups of different size and playing time be compared — and only if injury and exposure are defined the same way.',
    sources: ['sobry-2022-sledge-concussion-injury'],
    relations: [
      { type: 'related-to', to: 'rate-statistics' },
      { type: 'related-to', to: 'operational-definition' },
    ],
  },
];
