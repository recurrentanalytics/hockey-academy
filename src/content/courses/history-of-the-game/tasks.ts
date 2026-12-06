import type { Task } from '../../schema.ts';
import { CLASS_CHOICES, classChoice } from '../../classes.ts';

const C = 'history-of-the-game';

/** HST 120 — eight recall items (automatic) and three pieces of written work (rubric). */
export const tasks: Task[] = [
  {
    id: `${C}.first-rules`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['rules-history', 'founding-legend'], rules: ['history.montrealRules1877'],
    prompt: 'Which statement about the rules of 1877 does the Academy’s record support?',
    choices: [
      'They were the first rules of hockey ever written.',
      'They were first published in the Montreal Gazette on 27 February 1877, and were largely the English Hockey Association’s rules.',
      'They were written by James Creighton, as documents prove.',
      'They fixed the game at six players a side.',
    ],
    answer: 1,
    explanation: 'Publication in the Gazette on 27 February 1877 is documented. The Canadian Encyclopedia says the rules were the English Hockey Association’s with slight changes, and earlier rule lists exist in English books; McGill says Creighton is believed to have submitted them, without hard evidence. Teams were nine, then seven a side; six came in 1911.',
  },
  {
    id: `${C}.cup-nhl`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['stanley-cup'], rules: ['history.stanleyCupNHL1926'],
    prompt: 'From which year have only NHL teams competed for the Stanley Cup?',
    numeric: { value: 1926, tolerance: 0 },
    explanation: '1926; the Victoria Cougars (1925) were the last winners from another league. The Canadian Encyclopedia adds that the NHL gained formal control of the trophy only in 1947.',
  },
  {
    id: `${C}.order-stages`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['rules-history', 'stanley-cup'],
    rules: ['history.montreal1875', 'history.stanleyCup1893', 'history.nhl1917', 'history.centreRedLine', 'history.expansion1967'],
    prompt: 'Which list is in the right order, earliest first?',
    choices: [
      'First Stanley Cup — indoor game at the Victoria Skating Rink — NHL founded — centre red line — expansion to twelve teams',
      'Indoor game at the Victoria Skating Rink — first Stanley Cup — NHL founded — centre red line — expansion to twelve teams',
      'Indoor game at the Victoria Skating Rink — NHL founded — first Stanley Cup — expansion to twelve teams — centre red line',
      'Indoor game at the Victoria Skating Rink — first Stanley Cup — centre red line — NHL founded — expansion to twelve teams',
    ],
    answer: 1,
    explanation: '1875 Victoria Skating Rink; 1893 first Stanley Cup; 1917 NHL; 1943-44 centre red line; 1967-68 twelve teams.',
  },
  {
    id: `${C}.red-line`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['rules-history', 'centre-line'], rules: ['history.centreRedLine', 'history.centreRedLineModernEra'],
    prompt: 'In which NHL season was the centre red line introduced — the change the NHL says marks “the beginning of the modern era”? (Write the season, e.g. 1999-00.)',
    accept: ['1943-44', '1943–44', '1943-1944', '1943/44'],
    explanation: '1943-44, “to speed up the game and reduce offside calls”. Since 2005-06 the red line no longer counts for two-line passes.',
  },
  {
    id: `${C}.package-2005`, format: 'statistical-interpretation', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['rule-change-experiment'], rules: ['history.rules2005'],
    prompt: 'Suppose goals per game rose in 2005-06. Why can this not be credited to allowing the two-line pass?',
    choices: [
      'Because two-line passes are rare.',
      'Because several rules changed in the same season, so their effects cannot be separated.',
      'Because the NHL did not keep goal totals in 2005-06.',
      'Because rule changes never affect scoring.',
    ],
    answer: 1,
    explanation: 'The 2005-06 package moved lines, restored tag-up offside, added the trapezoid, banned changes after icing, reduced goalkeeper equipment and brought the shootout, all at once — and a lockout season preceded it. A rise could be due to any of them, together or apart.',
  },
  {
    id: `${C}.birthplace-class`, format: 'evidence-classification', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['founding-legend', 'evidence-classes'], rules: ['history.kingstonClaim'],
    prompt: 'Which evidence class fits: “A diary of the British officer Arthur Freeling records games of hockey at Kingston in 1843”?',
    choices: CLASS_CHOICES, answer: classChoice('F'),
    explanation: 'A documented historical fact, read in a reputable source: F. The claim built on it — that Kingston is the birthplace — is a different statement, and the source presents it as a claim.',
  },
  {
    id: `${C}.salming-first`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['source-criticism'], rules: ['history.salming1973'],
    prompt: 'What does NHL.com say about Börje Salming, who joined Toronto in 1973?',
    choices: [
      'He was the first European to play in the NHL.',
      'He was the NHL’s first European star, but not the first European to play in it.',
      'He was the first Soviet player in the NHL.',
      'He defected from Sweden to play in Toronto.',
    ],
    answer: 1,
    explanation: 'NHL.com names earlier Europeans — Ulf Sterner (1964-65), Jaroslav Jiřík (1969-70), Thommie Bergman (1972-73) — and calls Salming the first European star. “First” claims deserve a second look.',
  },
  {
    id: `${C}.goals-record`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['goals-and-assists'], rules: ['history.gretzkyPoints', 'history.ovechkinGoals2025'],
    prompt: 'Which statement is true as of the Academy’s records?',
    choices: [
      'Gretzky holds both the NHL career goals and points records.',
      'Ovechkin holds the career goals record; Gretzky still holds the career points record.',
      'Ovechkin holds both records.',
      'Richard holds the goals record with fifty in fifty games.',
    ],
    answer: 1,
    explanation: 'Ovechkin scored his 895th goal on 6 April 2025, passing Gretzky’s 894. Gretzky’s 2,857 points remain the record. Pages written before 2025 still call Gretzky the goals leader — the date of a source matters.',
  },
  {
    id: `${C}.legend-test`, format: 'conceptual-explanation', grading: 'rubric', kind: 'open', level: 2,
    concepts: ['founding-legend', 'source-criticism'],
    rules: ['history.birthplaceDispute', 'history.windsorClaim', 'history.kingstonClaim', 'history.montreal1875', 'history.europeanStickBall'],
    minWords: 150,
    prompt: 'Take one of the three birthplace claims — Montreal, Windsor or Kingston. In 150–250 words say what document it rests on, what that document can show, and what it cannot. End with the sentence about the claim that you would be willing to defend.',
    rubric: [
      { id: 'document', criterion: 'The document', max: 3, full: 'Names the evidence the claim rests on (the 1875 game and 1877 publication; the 1844 novel passage; Freeling’s 1843 diary and Sutherland’s campaign).', partial: 'Names the town and the story, not the document.' },
      { id: 'limit', criterion: 'What it can and cannot show', max: 4, full: 'Separates “a game was played here then” from “the game began here”, and notes what the document describes (a game of what kind, by whom).', partial: 'States that the claim is disputed without saying why.' },
      { id: 'defensible', criterion: 'A defensible sentence', max: 3, full: 'Ends with a sentence that the cited evidence supports exactly, no more.', partial: 'Ends with a sentence that still overreaches or is too vague to test.' },
    ],
    examinerNotes: 'The Canadian Encyclopedia (history.birthplaceDispute): “little clear evidence to pinpoint the game’s origins”. Windsor rests largely on an eight-word passage in a novel of 1844 (history.windsorClaim). Kingston: Freeling’s diary of 1843 is presented as documented; its status as birthplace owes much to Sutherland (history.kingstonClaim). Montreal 1875 is widely counted as the first organised indoor game (history.montreal1875). The encyclopedia’s origins article says organised play on skates and the earliest rules came from England (history.europeanStickBall). Reward precision about what a document shows; do not reward a verdict on the dispute itself.',
  },
  {
    id: `${C}.rule-change-effect`, format: 'statistical-interpretation', grading: 'rubric', kind: 'open', level: 3,
    concepts: ['rule-change-experiment', 'forward-pass', 'correlation-and-causation'],
    rules: ['history.offside1929', 'history.forwardPass'],
    minWords: 150,
    prompt: 'The NHL’s rule-change list says the forward-passing rules of 1929-30 “more than doubled” the number of goals. In 150–250 words: what would you need to check before accepting that the rules caused the rise, and why is this change easier to read than the 2005-06 package?',
    rubric: [
      { id: 'checks', criterion: 'What to check', max: 4, full: 'Names concrete checks: the actual goal totals and games per season, whether the number of teams or games changed, other changes the same season, and the mid-season amendment of December 1929.', partial: 'Says “other factors” without naming any.' },
      { id: 'comparison', criterion: 'Single change versus package', max: 3, full: 'Explains that one change in a season can be read more safely than many simultaneous ones, and that it is still a before-and-after comparison, not an experiment.', partial: 'Contrasts the two without the reason.' },
      { id: 'source', criterion: 'The source', max: 3, full: 'Notes that the list gives no goal totals, so the claim itself is unverified until the numbers are found.', partial: 'Treats the list’s words as a measured result.' },
    ],
    examinerNotes: 'history.offside1929: the list says the 1929-30 rules “more than doubled” goals and gives no totals; the rules were amended on 21 December 1929 (no attacker preceding the play into the zone). history.forwardPass: forward passing came in stages 1918-19, 1927-28/1928-29 and 1929-30. The concept rule-change-experiment states the limits. No goal totals for those seasons are in the Academy’s records — reward a student who says so.',
  },
  {
    id: `${C}.decade-account`, format: 'research-assignment', grading: 'rubric', kind: 'open', level: 4, lab: 'almanac',
    concepts: ['rules-history', 'source-criticism', 'founding-legend'],
    minWords: 250,
    prompt: 'Report the laboratory: a history of your chosen decade in 250–400 words, built only from the Almanac and Library records. Give each statement its record id. Then say which statements rest on a single encyclopedia, where two sources disagree, and what one further source would most improve your account.',
    rubric: [
      { id: 'account', criterion: 'The account', max: 4, full: 'A connected story of at least six events in order, each with its record id, saying what changed and why it mattered for the game.', partial: 'A list of dates without connection.' },
      { id: 'sources', criterion: 'Weighing the sources', max: 3, full: 'Identifies statements resting on an encyclopedia alone and recorded conflicts, and does not settle them beyond the sources.', partial: 'Mentions sources only in general.' },
      { id: 'next', criterion: 'The next source', max: 3, full: 'Names a specific source (an official league or federation page, a contemporary newspaper) and what it would settle.', partial: 'Asks for “more research”.' },
    ],
    examinerNotes: 'No answer key: the decade is the student’s choice. Check that every statement maps to a record id that exists and says what the record says; that conflicts recorded in notes (e.g. NHA 1909/1910, the first women’s game 10/11 February 1891, Foster Hewitt February/March 1923, PWHL first season) are reported rather than resolved; and that weaker sources (Wikipedia, a single encyclopedia) are flagged as such.',
  },
];
