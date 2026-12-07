import type { Task } from '../../schema.ts';
import { CLASS_CHOICES, classChoice } from '../../classes.ts';

const C = 'equipment-and-materials';

/** SKB 220 — eight recall items (automatic) and three pieces of written or applied work (rubric). */
export const tasks: Task[] = [
  {
    id: `${C}.glaciarium`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['ice-friction'], rules: ['equip.rink.glaciarium1876'],
    prompt: 'In which year did the first permanent, mechanically frozen ice rink open in London?',
    numeric: { value: 1876, tolerance: 0 },
    explanation: '1876: John Gamgee’s Glaciarium in Chelsea, opened on 7 January. The ice resurfacer followed in 1949.',
  },
  {
    id: `${C}.ice-solids`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['ice-friction'], sources: ['hutchins-2026-water-quality-ice-hardness'],
    prompt: 'In the 2026 rink study, which change lowered the static friction between skate and ice about as much as making the ice 1 °C warmer?',
    choices: [
      'Ultra-pure water, which made the ice harder',
      'Water with fewer total dissolved solids',
      'Colder ice',
      'A deeper hollow on the blade',
    ],
    answer: 1,
    explanation: 'Fewer dissolved solids. Colder ice was harder with more static friction; ultra-pure water gave softer ice. The authors support 80–100 ppm of dissolved solids for hockey.',
  },
  {
    id: `${C}.hollow`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['blade-hollow'], sources: ['federolf-2010-skate-sharpening-agility'],
    prompt: 'What did Federolf and Redmond find about skate hollows in an agility course?',
    choices: [
      'A deeper hollow (smaller radius) always made players faster.',
      'Players reliably felt which hollow they were skating on.',
      'A 3.18 mm hollow impeded players; between 9.53 and 22.23 mm the effect depended on the player.',
      'Hollow made no difference to friction.',
    ],
    answer: 2,
    explanation: 'Friction rose as the radius fell; 3.18 mm impeded performance; in the usual range the effect was player-specific, and players could not reliably identify their hollow.',
  },
  {
    id: `${C}.skate-parts`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['regulation-vs-convention'], rules: ['iihf.equip.skates', 'nhl.equip.skates'],
    prompt: 'What do the rulebooks say about how a skate is built?',
    choices: [
      'Both books set a minimum blade length and a maximum hollow.',
      'The IIHF allows four parts — boot, blade, blade holder, laces; the NHL book has no separate construction rule.',
      'The NHL requires steel blades; the IIHF allows titanium.',
      'Neither book mentions skates.',
    ],
    answer: 1,
    explanation: 'IIHF Rule 9.10: four parts, no figure-skate pick, no blade beyond toe or heel, no attachments. The NHL book mentions skates only in the uniform rule and in exempting them from goalie-equipment limits.',
  },
  {
    id: `${C}.players-or-sticks`, format: 'statistical-interpretation', grading: 'auto', kind: 'short', level: 1,
    concepts: ['stick-flex', 'shot-speed'], sources: ['kays-2014-field-stick-performance'],
    prompt: 'Kays and Smith found average puck speed differing by 32% between players and by 14% between sticks. How many times larger was the difference between players? Give one decimal.',
    numeric: { value: 2.3, tolerance: 0.05 },
    explanation: '32 ÷ 14 ≈ 2.3. With six players the comparison is rough, but it points the same way as the shooting studies of SKB 211: the shooter matters more than the stick.',
  },
  {
    id: `${C}.rebound`, format: 'statistical-interpretation', grading: 'auto', kind: 'short', level: 1,
    concepts: ['coefficient-of-restitution', 'puck'], sources: ['deane-shinbrot-2013-puck-temperature-wpi-report'],
    prompt: 'A frozen puck rebounded 54.2 mm unwarmed and 40.3 mm after 20 minutes of warming. By what percentage did the rebound fall? Give one decimal.',
    numeric: { value: 25.6, tolerance: 0.1, unit: '%' },
    explanation: '(54.2 − 40.3) ÷ 54.2 = 13.9 ÷ 54.2 ≈ 25.6%. But the rebound first rose to 63.4 mm after 5 minutes: the relation with temperature is not a straight line — and the source is an undergraduate report, not a peer-reviewed study.',
  },
  {
    id: `${C}.visor-injuries`, format: 'statistical-interpretation', grading: 'auto', kind: 'short', level: 1,
    concepts: ['impact-attenuation', 'rate-statistics'], sources: ['cimba-2021-face-shields-cmf-injuries'],
    prompt: 'Face and jaw injuries in the NHL fell from 30.7 to 14.3 a season after the visor rule. By what percentage did they fall? Give one decimal.',
    numeric: { value: 53.4, tolerance: 0.2, unit: '%' },
    explanation: '(30.7 − 14.3) ÷ 30.7 = 16.4 ÷ 30.7 ≈ 53.4% — roughly halved.',
  },
  {
    id: `${C}.visor-class`, format: 'evidence-classification', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['evidence-classes', 'correlation-and-causation'], sources: ['cimba-2021-face-shields-cmf-injuries'],
    prompt: 'Which evidence class fits: “Face and jaw injuries per season fell after the NHL’s visor rule”?',
    choices: CLASS_CHOICES, answer: classChoice('S'),
    explanation: 'A before-and-after comparison in records: S. It is consistent with visors preventing injuries, and the share of upper-face injuries among visor wearers points the same way — but other changes over the same seasons are not excluded by the comparison itself.',
  },
  {
    id: `${C}.explain-regulated`, format: 'conceptual-explanation', grading: 'rubric', kind: 'open', level: 2,
    concepts: ['regulation-vs-convention', 'equipment-standard', 'stick-flex'],
    rules: ['nhl.stick.maxLength', 'iihf.stick.bladeCurve', 'iihf.equip.skates', 'nhl.equip.puckFrozen', 'nhl.equip.neckProtection', 'nhl.equip.visor'],
    minWords: 150,
    prompt: 'In 150–250 words: which properties of sticks, skates, pucks and protection do the NHL and IIHF books regulate, and which do they leave to manufacturers and players? Give four examples with rule numbers, and suggest one reason why a book would regulate geometry but not material.',
    rubric: [
      { id: 'examples', criterion: 'Four examples', max: 4, full: 'Four regulated properties with rule numbers (stick length and curve, puck size and freezing, skate parts, visor, neck protection) and at least two unregulated ones (stick stiffness and material, hollow, blade profile, boot stiffness).', partial: 'Examples without rule numbers or no unregulated property.' },
      { id: 'reason', criterion: 'A reason', max: 4, full: 'A reasoned suggestion (geometry is checkable by an official with a gauge; material and stiffness need a laboratory; safety rules target harm, not performance), marked as the student’s interpretation.', partial: 'A reason given as fact.' },
      { id: 'clarity', criterion: 'Accuracy', max: 2, full: 'Values correct; no rule invented.', partial: 'One value wrong.' },
    ],
    examinerNotes: 'No rulebook states why it regulates what it does; any reason is interpretation (I). nhl.equip.skates records that the NHL book has no construction rule for skates.',
  },
  {
    id: `${C}.faster-blade`, format: 'literature-critique', grading: 'rubric', kind: 'open', level: 3,
    concepts: ['blade-profile', 'sample-size', 'source-criticism'],
    sources: ['whittom-2009-nitinol-skate-blade', 'holman-2024-blade-profile-thesis', 'robert-lachaine-2011-drom-skate-thesis', 'federolf-2010-skate-sharpening-agility'],
    minWords: 200,
    prompt: 'An advertisement says: “Our new blade makes you 2–5% faster — scientifically proven.” In 200–350 words, assess the claim against the Library’s studies of blades and boots, and say what study would make it believable.',
    rubric: [
      { id: 'source', criterion: 'The source of the claim', max: 3, full: 'Identifies the likely basis (a pilot of four players, conference abstract, the inconsistency about statistics, the manufacturer’s mass figure).', partial: 'Notes the small sample only.' },
      { id: 'context', criterion: 'Other studies', max: 4, full: 'Sets it against blade profile (26 players, no effect), the boot (more power, no faster) and hollows (player-specific, not perceived) — and explains why small studies may miss or exaggerate small effects.', partial: 'One other study or no explanation.' },
      { id: 'design', criterion: 'A convincing study', max: 3, full: 'Blinded, crossover, enough players for a 2% effect, on-ice timing, a stated primary outcome, independent of the maker.', partial: 'A larger sample only.' },
    ],
    examinerNotes: 'Whittom 2009: n = 4, conference abstract; “no mean comparisons” vs “p < 0.05”; 14% mass is the manufacturer’s claim. Holman 2024 thesis, n = 26. Robert-Lachaine 2011 thesis, n = 10.',
  },
  {
    id: `${C}.stick-report`, format: 'research-assignment', grading: 'rubric', kind: 'open', level: 4, lab: 'lab-biomechanics',
    concepts: ['stick-flex', 'measurement-vs-model', 'shot-speed'],
    sources: ['bigford-2009-puck-and-stick-characterization', 'kays-2014-field-stick-performance', 'worobets-2006-shaft-stiffness-puck-speed', 'gerbe-2017-blade-dic-thesis'],
    minWords: 200,
    prompt: 'Report in 200–350 words: your two modelled sticks (parameters and puck speeds), the stick studies you found with setting, sample and result, where the model and the studies agree or not, and which unregulated property of a stick you would test next and how.',
    rubric: [
      { id: 'model', criterion: 'The model', max: 3, full: 'Both sticks with all parameters; the assumptions (η, bend) named as assumptions.', partial: 'Results without parameters.' },
      { id: 'studies', criterion: 'The studies', max: 4, full: 'At least four stick studies with setting (rig / laboratory / ice), n and result; the rig-versus-player difference drawn out.', partial: 'Fewer studies or no setting.' },
      { id: 'next', criterion: 'Next test', max: 3, full: 'A specific unregulated property (stiffness, kick point, mass, blade cover) with a design that separates it from the player.', partial: 'A property without a design.' },
    ],
    examinerNotes: 'The stick model of the Biomechanics Lab is an educational model (M). Kays & Smith 2014: 32% between players vs 14% between sticks; Bigford & Smith 2009: wood 10% higher in an idealised rig.',
  },
];
