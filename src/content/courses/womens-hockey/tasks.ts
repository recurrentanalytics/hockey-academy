import type { Task } from '../../schema.ts';
import { CLASS_CHOICES, classChoice } from '../../classes.ts';

const C = 'womens-hockey';

/** HST 710 — eight recall items (automatic) and three pieces of written or applied work (rubric). */
export const tasks: Task[] = [
  {
    id: `${C}.worlds-first`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['world-championship'], rules: ['history.womenWorlds1990'],
    prompt: 'In which year did the IIHF hold the first women’s World Championship?',
    numeric: { value: 1990, tolerance: 0 },
    explanation: '1990, in Ottawa, with eight nations; Canada beat the United States 5-2 in the final. The Olympic tournament followed in 1998.',
  },
  {
    id: `${C}.olympic-finals`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['olympic-tournament'],
    rules: ['history.womenOlympics1998', 'women.olympics2002Canada', 'women.olympics2006Canada', 'women.olympics2010Canada', 'women.olympics2014Canada', 'women.olympics2018USA', 'women.olympics2022Canada', 'women.olympics2026USA'],
    prompt: 'In how many of the eight women’s Olympic finals from 1998 to 2026 did Canada and the United States meet?',
    numeric: { value: 7, tolerance: 0 },
    explanation: 'Seven. The exception is 2006, when Sweden beat the United States in the semi-final and lost the final 4-1 to Canada.',
  },
  {
    id: `${C}.two-nations`, format: 'statistical-interpretation', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['world-championship', 'correlation-and-causation'], rules: ['women.worldsOnlyCanadaUSA'],
    prompt: 'Canada and the United States have won all 25 women’s World Championships from 1990 to 2026. What follows from that record alone?',
    choices: [
      'Women’s hockey is not competitive enough for international tournaments.',
      'Other nations invest too little in women’s hockey.',
      'Two nations have won every title; the record does not say why, and an explanation needs other evidence.',
      'Canadian and American women are physically stronger.',
    ],
    answer: 2,
    explanation: 'The results establish the fact of dominance. Investment, numbers of players, leagues or fitness are possible explanations — hypotheses that need their own evidence. Ransdell’s fitness data from 2011 is one piece of such evidence, not a cause.',
  },
  {
    id: `${C}.pwhl-teams`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['franchise-league'], rules: ['women.pwhlTwelve2026'],
    prompt: 'How many teams play in the PWHL in 2026-27?',
    numeric: { value: 12, tolerance: 0, unit: 'teams' },
    explanation: 'Twelve, in two conferences of six: the six founding teams of 2023, Vancouver and Seattle from 2025-26, and Detroit, Las Vegas, Hamilton and San Jose from 2026-27.',
  },
  {
    id: `${C}.walter-cup`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['walter-cup'], rules: ['women.walterCup2024', 'women.walterCup2025', 'women.walterCup2026'],
    prompt: 'Which statement about the Walter Cup is right?',
    choices: [
      'Toronto won the first Walter Cup in 2024.',
      'Minnesota won the first two; Montréal became the first Canadian winner in 2026.',
      'Ottawa won the Walter Cup in 2025.',
      'The Walter Cup is the trophy of the women’s World Championship.',
    ],
    answer: 1,
    explanation: 'Minnesota beat Boston in 2024 and Ottawa in 2025; in 2026 the Montréal Victoire beat Ottawa 3-1 in the series. The Walter Cup is the PWHL’s championship trophy.',
  },
  {
    id: `${C}.contact-rules`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['body-check', 'illegal-hit'], rules: ['women.iihfIllegalHit', 'women.pwhlBodyChecking', 'women.usaHockeyBodyChecking', 'women.hockeyCanadaBodyChecking'],
    prompt: 'Which pair of rulebooks permits body contact in women’s hockey when a player clearly intends to play or gain the puck?',
    choices: [
      'USA Hockey and Hockey Canada',
      'The IIHF and the PWHL',
      'Only USA Hockey',
      'None of them: all four prohibit every contact',
    ],
    answer: 1,
    explanation: 'IIHF Rule 101.1 and PWHL Rule 52.1 use the same wording on intention to play the puck. USA Hockey prohibits body checking in all girls’ and women’s classifications; Hockey Canada penalises intentional body-checking, bumping, shoving or pushing.',
  },
  {
    id: `${C}.research-share`, format: 'statistical-interpretation', grading: 'auto', kind: 'short', level: 1,
    concepts: ['research-sex-balance', 'sample-and-population'], sources: ['stastny-2023-sprint-reference-values'],
    prompt: 'A meta-analysis of on-ice sprint studies pooled 2,254 male and 398 female players. What percentage of the players were female, to one decimal?',
    numeric: { value: 15.0, tolerance: 0.1, unit: '%' },
    explanation: '398 ÷ (2,254 + 398) = 398 ÷ 2,652 ≈ 15.0%. The authors found the female data too few for statistics, so the reference values are men’s values.',
  },
  {
    id: `${C}.concussion-class`, format: 'evidence-classification', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['evidence-classes', 'correlation-and-causation'], sources: ['bloom-2021-professional-women-concussion'],
    prompt: 'Which evidence class fits: “Female players have concussion rates similar to male players at various levels of play”?',
    choices: CLASS_CHOICES, answer: classChoice('S'),
    explanation: 'A comparison of rates across groups: S, a statistical association. In Bloom and colleagues’ abstract it is background drawn from earlier studies, not their own result — to rely on it, find the studies it rests on. It does not say why the rates are similar.',
  },
  {
    id: `${C}.explain-history`, format: 'conceptual-explanation', grading: 'rubric', kind: 'open', level: 2,
    concepts: ['world-championship', 'olympic-tournament', 'walter-cup'],
    rules: ['history.womenFirstGame1891', 'history.womenWorlds1990', 'history.womenOlympics1998', 'history.cwhl2007', 'history.nwhl2015', 'history.pwhlFounded2023'],
    minWords: 150,
    prompt: 'Tell the history of women’s hockey in 150–250 words, from the first recorded game to the PWHL of 2026-27, with five dates and the source each rests on.',
    rubric: [
      { id: 'dates', criterion: 'Dates and events', max: 4, full: 'Five correct dates spanning the whole history (1891, 1990, 1998, 2007/2015/2019, 2023/2024, 2026), each linked to its event.', partial: 'Three correct dates.' },
      { id: 'sources', criterion: 'Sources', max: 3, full: 'The kind of source for each (encyclopedia, federation, Olympedia, league site, news); the 10/11 February 1891 difference explained.', partial: 'Sources named for some dates.' },
      { id: 'leagues', criterion: 'The leagues', max: 3, full: 'Shows that professional leagues came and went (CWHL closing 2019; NWHL/PHF) before the PWHL, and how the PWHL grew to twelve teams.', partial: 'Mentions the PWHL only.' },
    ],
    examinerNotes: 'Records: history.womenFirstGame1891 (two sources, one day apart: game vs newspaper), history.womenWorlds1990 (CBC), history.womenOlympics1998 (Olympedia), history.cwhl2007 (Wikipedia + CBC), history.nwhl2015 (NBC Sports), history.pwhlFounded2023/FirstSeason2024 (thepwhl.com), women.pwhlTwelve2026. Do not reward the Canadian Encyclopedia’s “first season 2024-25” — the league’s own report contradicts it.',
  },
  {
    id: `${C}.rules-reasons`, format: 'literature-critique', grading: 'rubric', kind: 'open', level: 3,
    concepts: ['body-check', 'illegal-hit', 'source-criticism'],
    rules: ['women.iihfIllegalHit', 'women.usaHockeyBodyChecking', 'women.pwhlBodyChecking', 'women.checking1990Only'],
    sources: ['tuominen-2016-injuries-womens-international', 'bloom-2021-professional-women-concussion'],
    minWords: 200,
    prompt: 'In 200–350 words: compare how two rulebooks treat body contact in women’s hockey, say what reasons for the difference the sources give and which reasons are only assumed, and name the study that could show what a change of rule would do.',
    rubric: [
      { id: 'rules', criterion: 'The rules', max: 3, full: 'Two books compared correctly with rule numbers, including the shared IIHF/PWHL wording and the role of enforcement.', partial: 'Rules described without numbers or one misread.' },
      { id: 'reasons', criterion: 'Reasons given and assumed', max: 4, full: 'States that no rulebook gives a reason and none was found; the PWHL’s stated reason (players wanted physicality) as the only one on record; safety offered as a hypothesis, with the injury and concussion evidence read correctly (including that concussions are frequent without checking).', partial: 'Gives a reason as if it were documented.' },
      { id: 'study', criterion: 'The study', max: 3, full: 'A design comparing injury rates (or game measures) before and after a rule change, or between leagues with different enforcement, with its limits.', partial: 'A general call for research.' },
    ],
    examinerNotes: 'women.checkingBanReason is a not_found record: no official reason in IIHF 101, Hockey Canada 7.3 or USA Hockey 604. women.checking1990Only records the CBC/Zawadzka conflict (“later banned” vs “never banned, more strictly enforced”). Tuominen 2016: about half the men’s injury risk at IIHF women’s tournaments — an association, not a test of the checking rule. Bloom 2021 background: concussion rates similar to males despite rules without checking.',
  },
  {
    id: `${C}.library-count`, format: 'research-assignment', grading: 'rubric', kind: 'open', level: 4, lab: 'library',
    concepts: ['research-sex-balance', 'sample-and-population', 'sample-size'],
    sources: ['costello-2014-where-are-female-participants', 'paul-2023-male-vs-female-athletes-research'],
    minWords: 200,
    prompt: 'Report your count in 200–350 words: the subject, the number of works in each category (men, women, both, not stated) with sample sizes, how your result compares with Costello 2014 and Paul 2023, and two statements in the Academy’s courses that rest on men only.',
    rubric: [
      { id: 'count', criterion: 'The count', max: 4, full: 'Every work of the chosen subject classified, with the sample sizes and an honest “not stated” where the abstract is silent.', partial: 'Some works classified or sample sizes missing.' },
      { id: 'compare', criterion: 'Comparison', max: 3, full: 'Compared with Costello (39% female participants) and Paul (8.8% female-only studies) while noting that the Library is not a random sample of hockey research and Paul’s “hockey” may not be ice hockey.', partial: 'Compared without the limits.' },
      { id: 'consequence', criterion: 'Consequences', max: 3, full: 'Two concrete course statements whose samples are men only by their Library records, and a reasoned guess whether they hold for women, marked as a hypothesis.', partial: 'Consequences stated in general.' },
    ],
    examinerNotes: 'The count itself is the student’s; check it against the Library’s records. The Library is selected by the Academy’s topics, so its share is not an estimate for hockey research as a whole. women-hockey-research-share is a not_found record: no published figure for ice hockey exists in the Library.',
  },
];
