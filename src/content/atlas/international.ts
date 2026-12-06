import type { Concept } from '../schema.ts';

/** Atlas — the game between nations (course `international-hockey`, HST 702). */
export const concepts: Concept[] = [
  {
    id: 'olympic-tournament', name: 'Olympic ice hockey tournament', de: 'Olympisches Eishockeyturnier', department: 'studies', cls: 'F',
    definition: 'Played since Antwerp 1920. Who could take part changed more than the format: Canadian club teams until the 1950s, amateurs only — which kept Canada’s NHL professionals out and led Canada to stay away in 1972 and 1976 — and NHL players from 1998 to 2014 and again in 2026.',
    rules: ['history.olympics1920', 'history.canadaEarlyDominance', 'intl.canadaOlympicBoycott1972_1976', 'history.nhlOlympics1998', 'history.nhlOlympics2026Return'],
    relations: [
      { type: 'related-to', to: 'world-championship' },
      { type: 'related-to', to: 'best-on-best' },
    ],
  },
  {
    id: 'world-junior-championship', name: 'World Junior Championship', de: 'U20-Weltmeisterschaft', department: 'studies', cls: 'F',
    definition: 'The IIHF tournament for players under 20, played over the turn of the year. The 1977 edition was the fourth, and the first the IIHF sponsored and counts in its records.',
    rules: ['intl.wjcFirstOfficial1977', 'intl.wjc1977Winner', 'intl.wjc2026Winner'],
    relations: [
      { type: 'related-to', to: 'world-championship' },
      { type: 'related-to', to: 'relative-age-effect' },
    ],
  },
  {
    id: 'best-on-best', name: 'Best-on-best tournament', de: 'Turnier der Besten', deCoined: true, department: 'studies', cls: 'C',
    definition: 'A tournament in which each nation may field its best players, professionals included. The term is the NHL’s and the press’s, not a rule: NHL.com counts the 1976 Canada Cup as the first, and which later events count — Canada Cup, World Cup, 4 Nations, Olympics with NHL players — is a matter of definition.',
    rules: ['intl.canadaCupPurpose', 'intl.fourNations2025', 'history.nhlOlympics1998'],
    relations: [
      { type: 'related-to', to: 'olympic-tournament' },
    ],
  },
  {
    id: 'national-style', name: 'National style of play', de: 'Nationaler Spielstil', deCoined: true, department: 'studies', cls: 'I',
    definition: 'The idea that a nation’s teams play in a recognisable way — Soviet passing, Swedish skating, Finnish team play. What is documented are coaching traditions and development programmes; the styles themselves are described by players and writers, and the Library holds no measurement comparing them.',
    rules: ['intl.nationalStylesClaim', 'intl.tarasovPercival', 'intl.finlandSummit2009'],
    relations: [
      { type: 'related-to', to: 'source-criticism' },
      { type: 'related-to', to: 'correlation-and-causation' },
    ],
  },
];
