import type { Task } from '../../schema.ts';
import { CLASS_CHOICES, classChoice } from '../../classes.ts';

const C = 'international-hockey';

/** HST 702 — nine recall items (automatic) and three pieces of written or applied work (rubric). */
export const tasks: Task[] = [
  {
    id: `${C}.canada-golds`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['olympic-tournament'], rules: ['intl.olympicMenMedalTable'],
    prompt: 'How many men’s Olympic gold medals had Canada won in the tournaments from 1920 to 2026, by Olympedia’s medal table?',
    numeric: { value: 9, tolerance: 0 },
    explanation: 'Nine, from seventeen medals — ahead of the Soviet Union (7) and the United States (3). Six of the nine came from Canadian club teams between 1920 and 1952.',
  },
  {
    id: `${C}.boycott`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['olympic-tournament'], rules: ['intl.canadaOlympicBoycott1972_1976'],
    prompt: 'Why did Canada send no team to the Olympic hockey tournaments of 1972 and 1976?',
    choices: [
      'The IIHF had suspended Canada.',
      'Canada argued that the Soviet players were amateurs in name only, while its own professionals could not take part.',
      'The NHL refused to pause its season.',
      'Canada was playing the Summit Series at the same time.',
    ],
    answer: 1,
    explanation: 'The Olympics were for amateurs; Canada’s best players were NHL professionals. Canada argued that the Soviet players were amateurs in name only and stayed away in 1972 and 1976. NHL players only came in 1998.',
  },
  {
    id: `${C}.wjc-official`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['world-junior-championship'], rules: ['intl.wjcFirstOfficial1977'],
    prompt: 'The World Junior Championship that ended on 2 January of which year was the first the IIHF sponsored and counts in its records?',
    numeric: { value: 1977, tolerance: 0 },
    explanation: '1977, in Banská Bystrica and Zvolen; it was the fourth edition, and the three before it are listed as unofficial.',
  },
  {
    id: `${C}.titles-counting`, format: 'statistical-interpretation', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['world-championship', 'source-criticism'], rules: ['intl.worldChampionshipMostTitles'],
    prompt: 'A table gives Canada 28 men’s World Championship titles and “Soviet Union/Russia” 27. What is the soundest reading?',
    choices: [
      'Canada has been the stronger hockey nation over the whole history of the tournament.',
      'The totals depend on counting conventions — merging the Soviet Union with Russia, counting Olympic tournaments that doubled as World Championships — so the order is a result of the convention as well as of the games.',
      'The Soviet Union won 27 titles before 1991.',
      'The figures are wrong because the IIHF’s own site could not be read.',
    ],
    answer: 1,
    explanation: 'The table merges states with their successors and counts the Olympic years that also served as World Championships. A different convention gives different totals; and before 1998 Canada’s best professionals were mostly absent anyway.',
  },
  {
    id: `${C}.first-best-on-best`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['best-on-best'], rules: ['intl.canadaCupPurpose', 'intl.canadaCup1976'],
    prompt: 'In which year was the first Canada Cup played — the tournament NHL.com calls the first best-on-best multi-nation event with professional players?',
    numeric: { value: 1976, tolerance: 0 },
    explanation: '1976; Canada won it, Darryl Sittler scoring in overtime against Czechoslovakia.',
  },
  {
    id: `${C}.iihf-points`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['regular-season'], rules: ['iihf.points.system', 'diff.points'],
    prompt: 'In a preliminary round under IIHF rules a team has 3 regulation wins, 1 overtime win, 1 shootout loss and 2 regulation losses. How many points does it have?',
    numeric: { value: 12, tolerance: 0, unit: 'points' },
    explanation: '3 × 3 + 1 × 2 + 1 × 1 = 12. Under the NHL’s system the same record gives 4 × 2 + 1 = 9: the IIHF makes a regulation win worth more than an overtime win, the NHL does not.',
  },
  {
    id: `${C}.fight-rule`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['major-penalty'], rules: ['diff.fighting', 'iihf.penalty.fighting'],
    prompt: 'Two players fight in a World Championship game. What does the IIHF book prescribe for each of them?',
    choices: [
      'A five-minute major; both stay in the game.',
      'A two-minute minor.',
      'A major penalty and an automatic game misconduct.',
      'A match penalty.',
    ],
    answer: 2,
    explanation: 'Under IIHF rules a fighter is sent off for the rest of the game; the referee may waive the game misconduct for an unwilling combatant. In the NHL the fighters serve a five-minute major and stay in the game.',
  },
  {
    id: `${C}.greatest-game-class`, format: 'evidence-classification', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['evidence-classes', 'source-criticism'], rules: ['intl.redArmyCanadiensClaim'],
    prompt: 'Which evidence class fits: “The 3-3 tie between Montreal and Red Army on New Year’s Eve 1975 was the greatest game ever played”?',
    choices: CLASS_CHOICES, answer: classChoice('I'),
    explanation: 'A judgement of value: I, an interpretation. The score, the date and the shot count are facts; “greatest” is an assessment — and another NHL.com writer calls it a romantic exaggeration.',
  },
  {
    id: `${C}.style-class`, format: 'evidence-classification', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['national-style', 'evidence-classes'], rules: ['intl.nationalStylesClaim'],
    prompt: 'Which evidence class fits: “Swedes skate, Russians have skill, Finns play the team game” — said by a Finnish NHL player in an interview?',
    choices: CLASS_CHOICES, answer: classChoice('I'),
    explanation: 'A characterisation from experience: I. It could be turned into hypotheses (H) and tested with game data; as said, it is neither measured nor a fact about the game.',
  },
  {
    id: `${C}.why-best-on-best`, format: 'conceptual-explanation', grading: 'rubric', kind: 'open', level: 2,
    concepts: ['best-on-best', 'olympic-tournament'],
    rules: ['intl.canadaOlympicBoycott1972_1976', 'history.summitSeries1972', 'intl.canadaCupPurpose', 'history.nhlOlympics1998'],
    minWords: 150,
    prompt: 'Explain in 150–250 words why the best players of the world met for so long outside the Olympics — from the Summit Series of 1972 to the World Cup planned for 2028 — and what changed in 1998.',
    rubric: [
      { id: 'amateur', criterion: 'The amateur rule', max: 4, full: 'Olympics and World Championships for amateurs; Canada’s best were NHL professionals; the dispute over Soviet “amateurs” and Canada’s absence in 1972 and 1976.', partial: 'Mentions amateurs without the consequence.' },
      { id: 'alternatives', criterion: 'The alternatives', max: 3, full: 'Summit Series 1972, Canada Cup from 1976 as the first best-on-best event, World Cup, 4 Nations; run by the NHL and its players rather than the IIHF.', partial: 'Names one tournament.' },
      { id: 'since-1998', criterion: 'Since 1998', max: 3, full: 'NHL players at the Olympics from 1998 to 2014, absent in 2018 and 2022, back in 2026; so “best on best” depends on the league’s decision each time.', partial: '1998 named without what followed.' },
    ],
    examinerNotes: 'Facts: intl.canadaOlympicBoycott1972_1976 (Olympedia), history.summitSeries1972, intl.canadaCupFounding/Purpose (Canadian Encyclopedia; NHL.com), history.nhlOlympics1998/2018Out/2022Out/2026Return, intl.worldCup2028Announced. Do not reward a claim about how Soviet players were paid: Olympedia’s “likely correct” is the database’s judgement, not a document.',
  },
  {
    id: `${C}.style-critique`, format: 'literature-critique', grading: 'rubric', kind: 'open', level: 3,
    concepts: ['national-style', 'source-criticism', 'correlation-and-causation'],
    rules: ['intl.nationalStylesClaim', 'intl.flyersRedArmy1976', 'intl.finlandSummit2009', 'intl.tarasovPercival'],
    sources: ['lemoyne-2025-rae-pathways-four-nations', 'christie-2015-entry-discrimination-khl-effect'],
    minWords: 200,
    prompt: 'Take one claim about a national style from the Library — Barkov’s summary, NHL.com’s account of Philadelphia against Red Army, or the Finnish reform story. In 200–350 words: who made it, when and on what basis; which parts are documented and which are characterisation; and what measurement in comparable games could test it.',
    rubric: [
      { id: 'source', criterion: 'Who says it', max: 3, full: 'Speaker, medium, date and the distance from the events named; the record’s note used (e.g. the causal link is the journalist’s view; NHL.com’s characterisation made decades later).', partial: 'Source named without its position.' },
      { id: 'split', criterion: 'Fact and characterisation', max: 4, full: 'Separates the documented parts (scores, shots, a summit held, a book studied) from the characterisation; notes counter-evidence such as Tarasov’s Canadian handbook or the Finnish label being changed on purpose.', partial: 'Treats the whole claim as either true or false.' },
      { id: 'test', criterion: 'A test', max: 3, full: 'A concrete measure (e.g. passes before a shot, controlled entries, hits per game) compared across nations in comparable games, with what result would contradict the claim.', partial: '“More data” without a measure.' },
    ],
    examinerNotes: 'The Library holds no measured comparison of national styles; any answer claiming such a measurement is wrong. intl.flyersRedArmy1976 note: NHL.com explains the win by Shero’s system and physicality — a characterisation. intl.finlandSummit2009: causal attribution is the journalist’s; no federation document found (intl.finlandDevelopmentModelOfficial, not_found). Lemoyne 2025: RAE in all four nations — development systems share patterns.',
  },
  {
    id: `${C}.tournament-report`, format: 'research-assignment', grading: 'rubric', kind: 'open', level: 4, lab: 'almanac',
    concepts: ['olympic-tournament', 'best-on-best', 'source-criticism'],
    minWords: 200,
    prompt: 'Report your laboratory in 200–350 words: the tournament, who could take part, the result, the rules it was played under and how they differ from the NHL’s, and the claim you tested — its class, its source and what would confirm or refute it.',
    rubric: [
      { id: 'record', criterion: 'The record', max: 4, full: 'Year, winner, final and eligibility, each with the record id and the kind of source; conflicts from the notes reported.', partial: 'Result without sources or eligibility.' },
      { id: 'rules', criterion: 'The rules', max: 3, full: 'The relevant IIHF/NHL differences listed correctly, with one stated as a hypothesis about its effect.', partial: 'Differences listed, no hypothesis, or a hypothesis stated as fact.' },
      { id: 'claim', criterion: 'The claim', max: 3, full: 'A judgement found, classified correctly (usually I), and a test proposed that could go against it.', partial: 'Claim found but not classified, or no test.' },
    ],
    examinerNotes: 'Any tournament recorded in the Library is acceptable. For the 1996 World Cup the final is recorded with a conflict (Canadian Encyclopedia 3-2 in games vs NHL.com Game 3 after a split); a report that notes it earns full marks on “record”. Best-on-best tournaments before 1998 were not under the IIHF’s Olympic eligibility rules; check the student does not assume IIHF rules for NHL-run events without a source.',
  },
];
