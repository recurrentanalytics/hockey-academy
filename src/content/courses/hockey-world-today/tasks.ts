import type { Task } from '../../schema.ts';
import { CLASS_CHOICES, classChoice } from '../../classes.ts';

const C = 'hockey-world-today';

/** HST 105 — seven recall items (automatic) and three pieces of written or applied work (rubric). */
export const tasks: Task[] = [
  {
    id: `${C}.nhl-games`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['regular-season'], rules: ['org.nhlGames2026_27'],
    prompt: 'How many regular-season games does each NHL team play in 2026-27?',
    numeric: { value: 84, tolerance: 0 },
    explanation: '84, up from 82: 42 at home and 42 away, 1,344 games in all.',
  },
  {
    id: `${C}.nhl-playoffs`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['playoffs', 'stanley-cup'], rules: ['org.nhlPlayoffTeams', 'org.nhlPlayoffRounds'],
    prompt: 'How are the Stanley Cup Playoffs played?',
    choices: [
      'Eight teams, three rounds, best of five',
      'Sixteen teams, four rounds, each best of seven',
      'Sixteen teams, single games until a champion is left',
      'All thirty-two teams, best of three',
    ],
    answer: 1,
    explanation: 'The top three of each division plus two wild cards per conference make sixteen; four best-of-seven rounds, the last being the Stanley Cup Final.',
  },
  {
    id: `${C}.pwhl-standings`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['regular-season', 'overtime'], rules: ['org.pwhlPoints'],
    prompt: 'A PWHL team finishes with 10 regulation wins, 4 overtime or shootout wins, 3 overtime or shootout losses and 13 regulation losses. How many standings points does it have?',
    numeric: { value: 41, tolerance: 0 },
    explanation: '3-2-1-0: 10 × 3 + 4 × 2 + 3 × 1 + 13 × 0 = 41. Under the NHL’s system the same record gives 14 × 2 + 3 × 1 = 31.',
  },
  {
    id: `${C}.del-places`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['playoffs'], rules: ['org.delPlayoffs'],
    prompt: 'A DEL team finishes the main round in eighth place. What happens next?',
    choices: [
      'It goes straight to the quarter-finals.',
      'It plays a best-of-three pre-playoff series for a quarter-final place.',
      'Its season is over.',
      'It plays a relegation round.',
    ],
    answer: 1,
    explanation: 'Places 1-6 go straight to the quarter-finals; places 7-10 play best-of-three pre-playoffs. From the quarter-finals every series is best of seven.',
  },
  {
    id: `${C}.krefeld`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['promotion-and-relegation'], rules: ['org.delRelegationRule', 'org.delPromotion2026_27'],
    prompt: 'Under the DEL/DEL2 rule extended to 2030, what does a DEL2 club need in order to play in the DEL?',
    choices: [
      'A place in the DEL2’s top three',
      'To win the DEL2 championship and receive a DEL licence',
      'An invitation by the DEL’s clubs',
      'An arena of at least 4,500 seats and a top-two place',
    ],
    answer: 1,
    explanation: 'Only the DEL2 champion may go up, and promotion becomes real with a licence: Krefeld, champions in 2026, were promoted after their licence application succeeded. The 4,500-seat minimum was dropped in 2024.',
  },
  {
    id: `${C}.vezina`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['goaltender'], rules: ['org.vezinaTrophy', 'org.hartTrophy', 'org.connSmytheTrophy', 'org.presidentsTrophy'],
    prompt: 'Which NHL trophy goes to the goaltender judged best at his position?',
    choices: ['Hart Memorial Trophy', 'Conn Smythe Trophy', 'Vezina Trophy', 'Presidents’ Trophy'],
    answer: 2,
    explanation: 'The Vezina, voted by the general managers. The Hart is for the most valuable player in the regular season, the Conn Smythe for the playoffs, the Presidents’ Trophy for the team with the best regular-season record.',
  },
  {
    id: `${C}.iihf-class`, format: 'evidence-classification', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['world-championship', 'evidence-classes'], rules: ['org.iihfMembers'],
    prompt: 'Which evidence class fits: “As of January 2026 the IIHF had 84 member national associations”?',
    choices: CLASS_CHOICES, answer: classChoice('F'),
    explanation: 'A dated fact read at a source: F. Note the date — membership changes at congresses, and this figure was read in an Olympic reference database because iihf.com could not be reached.',
  },
  {
    id: `${C}.closed-or-open`, format: 'conceptual-explanation', grading: 'rubric', kind: 'open', level: 2,
    concepts: ['franchise-league', 'promotion-and-relegation'],
    rules: ['org.delRelegationRule', 'org.shlRelegation', 'org.nhlDraftFirst', 'org.nhlSalaryCap', 'history.relocations1990s'],
    minWords: 150,
    prompt: 'Explain in 150–250 words how a team enters and leaves a franchise league and a league with promotion and relegation, with one real example of each from the Academy’s records. Then say which instruments a franchise league uses to keep its teams competitive without relegation.',
    rubric: [
      { id: 'models', criterion: 'The two models', max: 4, full: 'Entry and exit described correctly for both: admission, relocation and inactivity versus sporting promotion and relegation (with any licence condition).', partial: 'One model described well, the other vaguely.' },
      { id: 'examples', criterion: 'Examples', max: 3, full: 'One dated example of each from the records (e.g. Seattle 2021 or Quebec to Colorado; Krefeld up and Dresden down for 2026-27, or the SHL play-out).', partial: 'Examples without dates or sources.' },
      { id: 'instruments', criterion: 'Instruments', max: 3, full: 'Names the draft and the salary cap and says what each does.', partial: 'Names one, or names both without what they do.' },
    ],
    examinerNotes: 'Records: history.expansion1990s, history.relocations1990s, history.vegas2017, history.seattle2021, history.utah2024 (franchise model); org.delRelegationRule, org.delPromotion2026_27, org.shlRelegation, org.liigaPromotionRelegation (pyramid). Draft from 1963 (org.nhlDraftFirst); cap from 2005-06 (org.nhlSalaryCap). Claims that the draft or the cap make the league more even are interpretations unless the student cites evidence; do not reward them as fact.',
  },
  {
    id: `${C}.points-incentive`, format: 'statistical-interpretation', grading: 'rubric', kind: 'open', level: 3,
    concepts: ['regular-season', 'overtime', 'expected-value'],
    rules: ['nhl.points.system', 'org.pwhlPoints', 'iihf.points.system'],
    minWords: 150,
    prompt: 'In the NHL a game that goes to overtime hands out three points in total; in a regulation result, two. In the PWHL every game hands out three. In 150–250 words, say how this could change what a team prefers late in a tied game, show it with a short calculation, and say what data would test whether teams actually play differently.',
    rubric: [
      { id: 'calculation', criterion: 'The calculation', max: 4, full: 'Shows the points at stake in each system (NHL: 2 or 2+1; 3-2-1-0: 3 or 2+1) and what a team gains or risks by pressing for a regulation win.', partial: 'Correct totals without the comparison.' },
      { id: 'hypothesis', criterion: 'A marked hypothesis', max: 3, full: 'States the expected difference in behaviour as a hypothesis (class H), not as a fact.', partial: 'States it as fact.' },
      { id: 'test', criterion: 'A test', max: 3, full: 'Names data and a comparison (e.g. shots or goals in the last minutes of tied games, by league or before and after a points change) and one confounder.', partial: 'Names data without a comparison.' },
    ],
    examinerNotes: 'NHL Rule 78.1: win 2, overtime/shootout loss 1 (nhl.points.system) — so a tied game going to overtime yields 3 points, a regulation result 2. PWHL and IIHF: 3-2-1-0 (org.pwhlPoints, iihf.points.system) — every game yields 3. The Academy has no study of late-game behaviour under either system: any claim that teams do play differently must be marked H unless the student brings verified evidence.',
  },
  {
    id: `${C}.league-profile`, format: 'research-assignment', grading: 'rubric', kind: 'open', level: 4, lab: 'almanac',
    concepts: ['regular-season', 'playoffs', 'franchise-league', 'promotion-and-relegation'],
    minWords: 200,
    prompt: 'Report the laboratory: a profile of the league you will follow, 200–350 words — founded, teams, kind, how a team enters or leaves, how the season is decided, what it plays for, who runs it — with the source kind for each fact, and a note on the game you watched: where it stood in the season and what was at stake.',
    rubric: [
      { id: 'profile', criterion: 'The profile', max: 4, full: 'All seven points answered from the Almanac record, each with its source kind; gaps in the record named as gaps.', partial: 'Most points, sources not distinguished.' },
      { id: 'season', criterion: 'The season', max: 3, full: 'Says how standings points are counted and how the champion is decided, citing the record or rule where the Academy has one and saying so where it does not.', partial: 'Describes the season from general knowledge.' },
      { id: 'game', criterion: 'The game in context', max: 3, full: 'Places the watched game in the table and the calendar and says concretely what each team could gain or lose.', partial: 'Describes the game without its context.' },
    ],
    examinerNotes: 'No answer key: the league is the student’s choice. Check against the Almanac record that the facts given are the record’s and that a “partial” record’s gaps are not filled from memory. For the NHL, PWHL and DEL the org.* facts give season length, points and playoff formats; for other leagues the Academy may hold none, and the student should say so.',
  },
];
