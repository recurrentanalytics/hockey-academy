import type { Concept } from '../schema.ts';

/** Atlas — the women's game (course `womens-hockey`, HST 710). */
export const concepts: Concept[] = [
  {
    id: 'body-check', name: 'Body check', de: 'Bodycheck', department: 'studies', cls: 'R',
    definition: 'Deliberate body contact to separate an opponent from the puck. How far it is allowed depends on the rulebook: in women’s hockey USA Hockey prohibits it and Hockey Canada penalises intentional body-checking, while the IIHF and the PWHL permit contact made with a clear intention of playing the puck.',
    rules: ['women.usaHockeyBodyChecking', 'women.hockeyCanadaBodyChecking', 'women.iihfIllegalHit', 'women.pwhlBodyChecking'],
    relations: [
      { type: 'related-to', to: 'illegal-hit' },
      { type: 'related-to', to: 'major-penalty' },
    ],
  },
  {
    id: 'illegal-hit', name: 'Illegal hit (women’s hockey)', de: 'Unerlaubter Körperangriff', deCoined: true, department: 'studies', cls: 'R',
    definition: 'IIHF Rule 101.1: in women’s hockey, body contact without a clear intention of playing or gaining the puck — including stepping or gliding into an opponent or using the boards to eliminate her — is an illegal hit, a minor or a major with game misconduct.',
    rules: ['women.iihfIllegalHit'],
    relations: [
      { type: 'related-to', to: 'body-check' },
    ],
  },
  {
    id: 'walter-cup', name: 'Walter Cup', de: 'Walter Cup', department: 'studies', cls: 'F',
    definition: 'The championship trophy of the PWHL, first won by Minnesota in 2024. From 2026-27 eight teams play for it in best-of-three first rounds, then best-of-five conference finals and final.',
    rules: ['women.walterCup2024', 'women.walterCup2025', 'women.walterCup2026', 'org.pwhlWalterCupPlayoffs'],
    relations: [
      { type: 'related-to', to: 'playoffs' },
    ],
  },
  {
    id: 'research-sex-balance', name: 'Sex balance of research samples', de: 'Geschlechterverteilung in Forschungsstichproben', deCoined: true, department: 'studies', cls: 'S',
    definition: 'The share of women and men among the participants of a body of research. In sports medicine women were 39% of participants in one count and 8.8% of studies studied female athletes alone in another; for ice hockey no published figure was found. A result measured on men describes men until it is tested on women.',
    sources: ['costello-2014-where-are-female-participants', 'paul-2023-male-vs-female-athletes-research', 'stastny-2023-sprint-reference-values'],
    relations: [
      { type: 'related-to', to: 'sample-and-population' },
      { type: 'related-to', to: 'selection-bias' },
    ],
  },
];
