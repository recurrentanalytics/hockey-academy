import type { Task } from '../../schema.ts';
import { CLASS_CHOICES, classChoice } from '../../classes.ts';

const C = 'para-ice-hockey';

/** HST 711 — nine recall items (automatic) and three pieces of written or applied work (rubric). */
export const tasks: Task[] = [
  {
    id: `${C}.paralympic-debut`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['para-ice-hockey'], rules: ['history.paraIceHockey', 'para.history.ornskoldsvik1976'],
    prompt: 'In which year did para ice hockey become an official Paralympic event?',
    numeric: { value: 1994, tolerance: 0 },
    explanation: '1994, at Lillehammer; Sweden won. Two Swedish teams had played an exhibition at the first Paralympic Winter Games in Örnsköldsvik in 1976.',
  },
  {
    id: `${C}.usa-titles`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['para-ice-hockey', 'olympic-tournament'],
    rules: ['para.paralympics.gold2002', 'para.paralympics.gold2010', 'para.paralympics.gold2014', 'para.paralympics.gold2018', 'para.paralympics.gold2022', 'para.paralympics.gold2026', 'para.paralympics.usaFiveStraight'],
    prompt: 'How many Paralympic titles in para ice hockey had the United States won by the end of Milano Cortina 2026?',
    numeric: { value: 6, tolerance: 0, unit: 'titles' },
    explanation: 'Six: 2002, and five in a row from 2010 to 2026 — the first team to win five consecutive Paralympic titles.',
  },
  {
    id: `${C}.frame-height`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['sledge'], rules: ['para.equip.frameHeight'],
    prompt: 'How high above the ice must the underside of a sledge’s main frame be, and why?',
    choices: [
      '2 to 3 cm, so the player sits as low as possible',
      '8.5 to 9.5 cm, so the puck can pass beneath the sledge',
      'At most 20 cm, so the player can see over the boards',
      'There is no rule; each player chooses',
    ],
    answer: 1,
    explanation: 'Rule 300 e): 8.5 cm minimum to 9.5 cm maximum. The IPC: “The puck must be able to pass underneath the sledge.” The 20 cm limit is for the seat (bucket), not the frame.',
  },
  {
    id: `${C}.curve-difference`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['stick-pick'], rules: ['para.equip.stickBladeCurve', 'iihf.stick.bladeCurve'],
    prompt: 'By how many centimetres is the blade curve allowed in para ice hockey smaller than the curve the IIHF allows a skater?',
    numeric: { value: 0.4, tolerance: 0.01, unit: 'cm' },
    explanation: 'IIHF 1.9 cm − para 1.5 cm = 0.4 cm.',
  },
  {
    id: `${C}.teeing`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['teeing'], rules: ['para.rules.teeing'],
    prompt: 'What is teeing?',
    choices: [
      'Placing the puck on a tee for a penalty shot',
      'Hitting an opponent with the pick end of the stick',
      'Driving the front of one’s sledge straight into an opponent',
      'Two players colliding side by side along the boards',
    ],
    answer: 2,
    explanation: 'Rule 1031: contact “with any part of the front radius of his sled straight into an opponent”, or into the goalkeeper in the crease — a minor, a major and game misconduct, or a match penalty.',
  },
  {
    id: `${C}.roster`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['para-ice-hockey'], rules: ['para.eligibility.femaleRosterBonus'],
    prompt: 'A team’s squad includes one woman. How many players, not counting the two goalkeepers, may it register?',
    numeric: { value: 16, tolerance: 0, unit: 'players' },
    explanation: 'Sixteen instead of fifteen (Regulations 9.3.3): the extra place is the reward for a squad with at least one woman.',
  },
  {
    id: `${C}.leg-length`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['minimum-impairment-criteria', 'operational-definition'], rules: ['para.classification.mic.legLength', 'para.classification.mic.rangeOfMotion'],
    prompt: 'Which athlete meets a minimum impairment criterion of para ice hockey?',
    choices: [
      'One leg 5 cm shorter than the other',
      'Limited movement in the hip region only',
      'One leg 8 cm shorter than the other, measured from the navel to the inner ankle bone',
      'A knee that lacks 20 degrees of extension',
    ],
    answer: 2,
    explanation: 'The criterion is at least 7 cm. Hip-only limitation does not qualify, and a knee extension defect must be at least 30 degrees.',
  },
  {
    id: `${C}.strength-class`, format: 'evidence-classification', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['evidence-classes', 'correlation-and-causation'], sources: ['skovereng-2013-sledge-strength-sprint'],
    prompt: 'Which evidence class fits: “In thirteen national-team players, upper-body strength correlated strongly with 30-m sprint time”?',
    choices: CLASS_CHOICES, answer: classChoice('S'),
    explanation: 'A correlation in one sample: S. It does not show that strength causes speed; the training study of Sandbakk and colleagues is the stronger (still small) test of that.',
  },
  {
    id: `${C}.injury-rate`, format: 'statistical-interpretation', grading: 'auto', kind: 'short', level: 1,
    concepts: ['injury-rate', 'rate-statistics'], sources: ['sobry-2022-sledge-concussion-injury'],
    prompt: 'At 13.2 injuries per 1,000 athlete-exposures, how many injuries would you expect for a squad of 20 players over 30 games and practices each? Give one decimal.',
    numeric: { value: 7.9, tolerance: 0.1, unit: 'injuries' },
    explanation: '20 × 30 = 600 athlete-exposures; 600 × 13.2 / 1,000 = 7.92 ≈ 7.9. The survey found far more injuries in games than in practice, so a season with more games would expect more — and the 95% interval, 9.6 to 17.6, gives a range of about 5.8 to 10.6.',
  },
  {
    id: `${C}.explain-sledge`, format: 'conceptual-explanation', grading: 'rubric', kind: 'open', level: 2,
    concepts: ['sledge', 'stick-pick', 'teeing'],
    rules: ['para.equip.frameHeight', 'para.equip.bucketHeight', 'para.equip.picks', 'para.equip.stickLength', 'para.rules.propulsion', 'para.rules.teeing', 'para.equip.fullFaceMask'],
    minWords: 150,
    prompt: 'In 150–250 words, explain to someone who has only seen standing hockey how a para ice hockey player moves, handles the puck and shoots, and how three equipment rules make that game possible or safe. Give the rule number and value for each.',
    rubric: [
      { id: 'movement', criterion: 'Movement and puck', max: 4, full: 'Picks push, a turn of the wrist brings the blade to the puck; two sticks allow either hand; the puck passes under the sledge.', partial: 'Movement or puck handling described, not both.' },
      { id: 'rules', criterion: 'Three rules', max: 4, full: 'Three rules with numbers and values (e.g. frame 8.5–9.5 cm, 300 e; picks ≥ 6 teeth, ≤ 4 mm, 308; stick ≤ 100 cm, 307; full face mask, 311; teeing, 1031), each tied to what it makes possible or prevents.', partial: 'Rules named without values or purpose.' },
      { id: 'clarity', criterion: 'Clarity', max: 2, full: 'Understandable without the rulebook; no claim beyond the records.', partial: 'Assumes knowledge or overstates.' },
    ],
    examinerNotes: 'Rulebook: World Para Ice Hockey 2018–2022, quotes transcribed from page images (no text layer). The puck-beneath purpose is stated on paralympic.org/ice-hockey/about. Do not reward “one third of the sledge” for blade length: the about page says it, Rule 305 as read does not.',
  },
  {
    id: `${C}.class-critique`, format: 'literature-critique', grading: 'rubric', kind: 'open', level: 3,
    concepts: ['minimum-impairment-criteria', 'selection-bias', 'source-criticism'],
    rules: ['para.classification.oneSportClass', 'para.classification.mic.musclePower', 'para.classification.mic.legLength'],
    sources: ['molik-2012-sledge-game-performance-disability'],
    minWords: 200,
    prompt: 'In 200–350 words: what does Molik and colleagues’ study of Vancouver 2010 show about the single sport class, what are its two readings, and what study would decide between them?',
    rubric: [
      { id: 'study', criterion: 'The study', max: 3, full: '54 of 114 players grouped by impairment, 20 games video-analysed with a game-efficiency sheet; differences in training, height and sledge length, no clear difference in efficiency.', partial: 'Result stated without the design.' },
      { id: 'readings', criterion: 'Two readings', max: 4, full: 'Both readings the authors give: no further classification needed, or more impaired players under-represented (a selection effect) — and why the data cannot separate them.', partial: 'One reading only.' },
      { id: 'design', criterion: 'Decisive study', max: 3, full: 'A design reaching beyond the elite (e.g. national leagues or development players), measuring pushing, turning or shooting by impairment, with a stated sample and outcome.', partial: 'A general call for more research.' },
    ],
    examinerNotes: 'notfound-para-ice-hockey-evidence-based-classification: no study developing or testing evidence-based classification was found. Molik 2012 is the only study relating impairment type to game performance; its abstract was read, not the full text.',
  },
  {
    id: `${C}.studies-report`, format: 'research-assignment', grading: 'rubric', kind: 'open', level: 4, lab: 'library',
    concepts: ['sample-size', 'sample-and-population', 'injury-rate'],
    sources: ['sandbakk-2014-sledge-repeated-sprints', 'skovereng-2013-sledge-strength-sprint', 'baumgart-2016-sledge-lab-determinants', 'sandbakk-2014-sledge-strength-training', 'sobry-2022-sledge-concussion-injury', 'webborn-2012-vancouver-2010-paralympic-injuries'],
    minWords: 200,
    prompt: 'Report in 200–350 words: your table of the Library’s para ice hockey studies (who, how many, design, main result), what the table says about how far the results generalise, and a design for the first study of shooting on a sledge.',
    rubric: [
      { id: 'table', criterion: 'The table', max: 4, full: 'All sledge studies of the Library with nation/level, n, design and a number each; the shared Norwegian samples noticed.', partial: 'Some studies or columns missing.' },
      { id: 'generalise', criterion: 'Generalisation', max: 3, full: 'Says that small elite samples, mostly one team and mostly men or unstated sex, limit the reach; separates surveys and laboratory tests.', partial: 'States a limit without reasons.' },
      { id: 'design', criterion: 'Shooting study', max: 3, full: 'Participants, measure (e.g. puck speed by radar or video), conditions (stick, hand, impairment), and what result would show a difference from standing shooting.', partial: 'A design without measure or comparison.' },
    ],
    examinerNotes: 'notfound-sledge-hockey-shooting-biomechanics: no peer-reviewed study of shooting or puck speed in para ice hockey was found. Four of the propulsion studies used Norwegian national-team players (n = 8–13).',
  },
];
