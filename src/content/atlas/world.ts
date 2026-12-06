import type { Concept } from '../schema.ts';

/** Atlas — the history of the game and how it is organised today (HST 120, HST 105). */
export const concepts: Concept[] = [
  {
    id: 'founding-legend', name: 'Founding legend', de: 'Gründungslegende', deCoined: true, department: 'studies', cls: 'I',
    definition: 'A story of origins — a first game, a birthplace, an inventor — told more confidently than the documents allow. The test is not whether the story is old or popular but what was written down at the time, by whom, and what it actually describes. Many founding stories rest on one passage, one diary or one later campaign.',
    rules: ['history.birthplaceDispute', 'history.windsorClaim', 'history.kingstonClaim'],
    relations: [
      { type: 'instance-of', to: 'source-criticism' },
      { type: 'related-to', to: 'rules-history' },
    ],
  },
  {
    id: 'stanley-cup', name: 'Stanley Cup', de: 'Stanley Cup', department: 'studies', cls: 'F',
    definition: 'The trophy donated by Lord Stanley of Preston in 1892 and first awarded in 1893. Until 1915 a holder could be challenged; from 1915 it was played between the champions of two professional leagues, and since 1926 only NHL teams have competed for it. It is awarded each year to the winner of the Stanley Cup Final.',
    rules: ['history.stanleyCup1893', 'history.stanleyCupChallengeEra', 'history.stanleyCupNHL1926', 'org.stanleyCupFinal'],
    relations: [
      { type: 'related-to', to: 'playoffs' },
      { type: 'related-to', to: 'franchise-league' },
    ],
  },
  {
    id: 'franchise-league', name: 'Franchise league', de: 'Geschlossene Liga', department: 'studies', cls: 'I',
    definition: 'A league whose membership the league itself decides. Teams enter by being admitted as new franchises (expansion) and leave by moving (relocation) or by being wound up, not by sporting results; there is no relegation. The NHL is the model: it grew from six teams to thirty-two by admission, and moved franchises between cities.',
    rules: ['history.expansion1967', 'history.expansion1990s', 'history.relocations1990s', 'history.utah2024'],
    relations: [
      { type: 'related-to', to: 'promotion-and-relegation' },
      { type: 'related-to', to: 'salary-cap' },
      { type: 'related-to', to: 'player-draft' },
    ],
  },
  {
    id: 'promotion-and-relegation', name: 'Promotion and relegation', de: 'Auf- und Abstieg', department: 'studies', cls: 'F',
    definition: 'The European arrangement in which leagues form a pyramid and teams move between levels by results. The rules are set by the leagues and change: in Germany only the DEL2 champion may go up, and then only with a licence; in Sweden the last two of the SHL play out who goes down; Finland’s Liiga, long without sporting relegation, has been reintroducing it.',
    rules: ['org.delRelegationRule', 'org.delPromotion2026_27', 'org.shlRelegation', 'org.liigaPromotionRelegation'],
    relations: [
      { type: 'related-to', to: 'franchise-league' },
      { type: 'related-to', to: 'regular-season' },
    ],
  },
  {
    id: 'regular-season', name: 'Regular season', de: 'Hauptrunde', department: 'studies', cls: 'F',
    definition: 'The fixed schedule every team of a league plays, which decides the standings and who goes on to the playoffs. Its length is a league decision and changes: in 2026-27 an NHL team plays 84 games, a PWHL team 30 and a DEL team 52.',
    rules: ['org.nhlGames2026_27', 'org.pwhlGames2026_27', 'org.delGames'],
    relations: [
      { type: 'prerequisite-of', to: 'playoffs' },
      { type: 'related-to', to: 'promotion-and-relegation' },
    ],
  },
  {
    id: 'playoffs', name: 'Playoffs', de: 'Playoffs', department: 'studies', cls: 'F',
    definition: 'The knockout series after the regular season that decide the champion. Each pairing is a series won by the first team to a set number of wins: in the NHL sixteen teams play four best-of-seven rounds; in the DEL the top six go straight to the quarter-finals and places seven to ten play best-of-three pre-playoffs.',
    rules: ['org.nhlPlayoffTeams', 'org.nhlPlayoffRounds', 'org.delPlayoffs', 'org.pwhlWalterCupPlayoffs'],
    relations: [
      { type: 'related-to', to: 'stanley-cup' },
    ],
  },
  {
    id: 'player-draft', name: 'Draft', de: 'Draft', department: 'studies', cls: 'F',
    definition: 'The procedure by which the clubs of a franchise league take turns selecting young players, who may then sign only with the club that chose them. The NHL held its first draft in June 1963.',
    rules: ['org.nhlDraftFirst'],
    relations: [
      { type: 'related-to', to: 'franchise-league' },
    ],
  },
  {
    id: 'salary-cap', name: 'Salary cap', de: 'Gehaltsobergrenze', department: 'studies', cls: 'F',
    definition: 'An upper limit on what one club may pay its players in a season, agreed between league and players. The NHL introduced one for 2005-06, at US$39 million per team, after the 2004-05 season was cancelled by a lockout.',
    rules: ['org.nhlSalaryCap', 'history.salaryCap2005', 'history.lockout2004'],
    relations: [
      { type: 'related-to', to: 'franchise-league' },
    ],
  },
  {
    id: 'world-championship', name: 'World Championship', de: 'Weltmeisterschaft', department: 'studies', cls: 'F',
    definition: 'The annual tournament of national teams run by the IIHF. The first held apart from the Olympics was in 1930; today it is played in divisions, with the top two of Division I A promoted to the Top Division each year. The IIHF World Ranking is built from these placings and the last Olympic tournament.',
    rules: ['history.firstWorldChampionship1930', 'org.iihfWorldChampionshipDivisions', 'org.iihfWorldRanking'],
    relations: [
      { type: 'related-to', to: 'promotion-and-relegation' },
    ],
  },
];
