import type { Task } from '../../schema.ts';
import { CLASS_CHOICES, classChoice } from '../../classes.ts';

const C = 'equipment-evolution';

/** HST 720 — seven recall items (automatic) and three pieces of written or applied work (rubric). */
export const tasks: Task[] = [
  {
    id: `${C}.hook`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['curved-blade'], rules: ['equip.curvedBlade.spread1969', 'nhl.stick.bladeCurve'],
    prompt: 'TIME measured Stan Mikita’s hook in 1969 at about 1½ inches. By how many inches did it exceed the NHL limit of today?',
    numeric: { value: 0.75, tolerance: 0.01, unit: 'in' },
    explanation: '1.5 − 0.75 = 0.75 in: twice today’s limit of three-quarters of an inch.',
  },
  {
    id: `${C}.first-limit`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['curved-blade', 'source-criticism'], rules: ['equip.curvedBlade.firstLimit'],
    prompt: 'What can be said, on the Library’s records, about when the NHL first limited the blade curve?',
    choices: [
      'The NHL rulebook dates it to 1 September 1967.',
      'Encyclopedia articles give it differently (by 1967; ½ inch in 1970), the league’s own history gives no date, and no source dates the change to ¾ inch.',
      'It was limited to ¾ inch from the start, in 1970.',
      'The curve has never been limited in the NHL.',
    ],
    answer: 1,
    explanation: 'equip.curvedBlade.firstLimit rests on encyclopedia articles that disagree; NHL.com says only that curves were eventually limited; the move to ¾ inch is a not_found record.',
  },
  {
    id: `${C}.which-first`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['source-criticism'], rules: ['equip.rink.glaciarium1876', 'history.zamboni1949', 'equip.skates.tuuk1975', 'equip.stick.onePieceBauer2002'],
    prompt: 'Which came first?',
    choices: [
      'The first ice resurfacer',
      'The Tuuk blade holder',
      'The first permanent, mechanically frozen rink',
      'The one-piece stick that Bauer calls the first',
    ],
    answer: 2,
    explanation: 'The Glaciarium, 1876; the resurfacer 1949; the Tuuk holder 1975; Bauer’s Tri-Flex 2002 (the company’s own claim to a first).',
  },
  {
    id: `${C}.plante`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['goaltender'], rules: ['history.goalieMask'],
    prompt: 'In which year did Jacques Plante return to an NHL game wearing a fibreglass mask?',
    numeric: { value: 1959, tolerance: 0 },
    explanation: '1959, on 1 November at Madison Square Garden, after a shot by Andy Bathgate cut him. By the end of 1973-74 no bare-faced goaltender remained.',
  },
  {
    id: `${C}.pad-width`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['goaltender-equipment-limits'], rules: ['nhl.equip.legPadWidth', 'iihf.equip.legGuardWidth'],
    prompt: 'The NHL limits a leg pad to 11 inches wide. How many centimetres is that, to one decimal? (1 in = 2.54 cm)',
    numeric: { value: 27.9, tolerance: 0.05, unit: 'cm' },
    explanation: '11 × 2.54 = 27.94 ≈ 27.9 cm — almost exactly the IIHF limit of 28 cm.',
  },
  {
    id: `${C}.grandfather`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['grandfather-clause'], rules: ['history.helmetsMandatory1979'],
    prompt: 'Helmets became mandatory for new NHL players in 1979. The last player without one retired after the 1996-97 season. For how many years, counting from 1979 to 1997, did bare heads remain in the league?',
    numeric: { value: 18, tolerance: 0, unit: 'years' },
    explanation: '1997 − 1979 = 18 years: the length of a grandfathered rule is the length of the last exempt career.',
  },
  {
    id: `${C}.scoring-class`, format: 'evidence-classification', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['evidence-classes', 'goaltender-equipment-limits'], rules: ['equip.goalieGear.chestArm2018'],
    prompt: 'Which evidence class fits: “Smaller goaltending equipment raised scoring in the NHL”, as long as no study has separated the equipment cuts from other changes?',
    choices: CLASS_CHOICES, answer: classChoice('H'),
    explanation: 'A plausible but untested claim: H. The 2018 rule’s stated aims (saves by ability; more scoring) are aims, and 2005-06 brought several rule changes at once.',
  },
  {
    id: `${C}.explain-curve`, format: 'conceptual-explanation', grading: 'rubric', kind: 'open', level: 2,
    concepts: ['curved-blade', 'rules-history', 'source-criticism'],
    rules: ['equip.curvedBlade.origin', 'equip.curvedBlade.spread1969', 'equip.curvedBlade.firstLimit', 'nhl.stick.bladeCurve', 'iihf.stick.bladeCurve'],
    minWords: 150,
    prompt: 'In 150–250 words, tell the history of the curved blade from its origin to today’s limits. Give the source for each date and say which parts are disputed.',
    rubric: [
      { id: 'story', criterion: 'The story', max: 4, full: 'Origin (Mikita/Hull, about 1962), spread (more than half by February 1969, the 1½-in hook, goaltenders’ complaints), limit (½ in in 1970 per encyclopedia), today (¾ in NHL, 1.9 cm IIHF).', partial: 'Two of the four stages.' },
      { id: 'sources', criterion: 'Sources', max: 4, full: 'NHL.com, TIME, encyclopedia and rulebook named for the right facts; the Bathgate dispute and the 1967/1970 conflict stated; the undated move to ¾ in admitted.', partial: 'Sources for some dates.' },
      { id: 'clarity', criterion: 'Clarity', max: 2, full: 'A reader can follow it; no invented date.', partial: 'A date given that the records do not hold.' },
    ],
    examinerNotes: 'equip.curvedBlade.threeQuarterInch is not_found: reward a student who says the date is unknown, penalise one who supplies it.',
  },
  {
    id: `${C}.innovation-claim`, format: 'literature-critique', grading: 'rubric', kind: 'open', level: 3,
    concepts: ['goaltender-equipment-limits', 'correlation-and-causation', 'source-criticism'],
    rules: ['equip.goalieGear.nhl2005', 'equip.goaliePads.height2013', 'equip.goalieGear.chestArm2018'],
    minWords: 200,
    prompt: 'A commentator says: “Every time the NHL shrank the goalie gear, scoring went up — the gear was the problem.” In 200–350 words, say what the records show about the cuts, what they do not show, and how the claim could be tested.',
    rubric: [
      { id: 'record', criterion: 'The record', max: 3, full: 'The three cuts dated and described (2005 about 11%, pads 12→11 in; 2013 height by the leg, about 2 in; 2018 pants and chest-arm), with sources.', partial: 'Cuts listed without dates or sources.' },
      { id: 'gap', criterion: 'What is missing', max: 4, full: 'No scoring data in the records; other rule changes in 2005-06; stated aims are not results; regression to the mean or league-wide trends possible.', partial: 'Says only that correlation is not causation.' },
      { id: 'test', criterion: 'A test', max: 3, full: 'Save percentage before and after each cut with a comparison (e.g. against a league without the cut, or goaltenders who changed gear mid-season), with the confounders named.', partial: 'A before/after comparison without control.' },
    ],
    examinerNotes: 'The Library holds no record of league scoring by season for these years; any figure the student gives must come with its source or be marked as an assumption.',
  },
  {
    id: `${C}.timeline-report`, format: 'research-assignment', grading: 'rubric', kind: 'open', level: 4, lab: 'library',
    concepts: ['source-criticism', 'rules-history'],
    rules: ['equip.stick.woodToAluminiumToComposite', 'equip.goaliePads.synthetic1990s', 'history.goalieMask', 'equip.neckGuard.nhl2026'],
    minWords: 200,
    prompt: 'Present your timeline in 200–350 words: one piece of equipment, every dated record with the kind of source, the rule that answered each change, the studies that could speak to it, and the most important gap.',
    rubric: [
      { id: 'timeline', criterion: 'The timeline', max: 4, full: 'At least five dated entries for one piece, each with the record id and the kind of source (rulebook, league, newspaper, encyclopedia, manufacturer).', partial: 'Fewer entries or sources missing.' },
      { id: 'rules', criterion: 'Rules and studies', max: 3, full: 'The rule or rules that answered the changes, with numbers, and at least one study that measured the piece.', partial: 'Rules or studies, not both.' },
      { id: 'gap', criterion: 'The gap', max: 3, full: 'A specific missing date or measurement, why it matters, and where it might be found.', partial: 'A general remark that more research is needed.' },
    ],
    examinerNotes: 'Manufacturer firsts (Bauer 1933, 1975, 2002) must be presented as the company’s claims. Not_found records: tube skates and plastic boots, first frozen pucks, the ¾-inch curve date.',
  },
];
