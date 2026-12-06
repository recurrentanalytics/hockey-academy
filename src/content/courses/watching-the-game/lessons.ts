import type { Lesson } from '../../schema.ts';

const C = 'watching-the-game';
const LAF = 'lafontaine-1998-time-motion-ice-hockey';
const BRACKO = 'bracko-1998-skating-characteristics';
const HB = 'hughes-2002-performance-indicators';
const HF = 'hughes-2004-notational-analysis-of-sport';
const OD07 = 'odonoghue-2007-reliability-issues';
const OD10 = 'odonoghue-2010-research-methods';
const JAMES = 'james-2007-reliability-categorical';
const BREWER = 'brewer-2002-systematic-observation';
const MACK = 'mackenzie-2013-performance-analysis-football';
const HUTCH = 'hutchison-2014-heads-up-checklist';
const LANDIS = 'landis-1977-observer-agreement';
const W94 = 'williams-1994-visual-search';
const W06 = 'williams-2006-perceiving-patterns';

export const lessons: Lesson[] = [
  {
    id: `${C}.1-situations`, courseId: C, mode: 'lecture', title: 'A Game in Situations', minutes: 40,
    summary: 'Why an untrained eye follows the puck, what experienced observers look at instead, and how to cut a game into situations by zone, possession and strength before saying anything about it.',
    concepts: ['systematic-observation', 'zones', 'possession', 'strength-state', 'game-structure'],
    blocks: [
      { type: 'prose', text: 'In your first game you watched the puck. Everyone does. This course teaches a second way of watching: by a method, so that what you write down could be checked by someone else. It borrows that method from performance analysis, the field that turns games into records.' },
      { type: 'heading', text: 'Where the eyes go' },
      { type: 'claim', cls: 'E', sources: [W94], text: 'In a study of thirty soccer players anticipating passes from film, the inexperienced fixated more on the ball and the passer; the experienced looked at “the positions and movements of other players”, fixated more locations and made shorter fixations (Williams, Davids & Burwitz 1994).' },
      { type: 'claim', cls: 'E', sources: [W06], text: 'Skilled soccer players recognised patterns of play more quickly and accurately than less skilled ones even when the players were reduced to moving points of light, which the authors read as patterns being defined by “the unique relations between players” (Williams, Hodges & North 2006).' },
      { type: 'claim', cls: 'I', sources: [W94, W06], text: 'Both studies are of soccer, and both report what experts do, not that copying them makes a novice better. The Academy takes from them only a working rule: look away from the puck on purpose, and look at the spaces between players.' },
      { type: 'task', taskId: `${C}.experts-look` },
      { type: 'heading', text: 'Situations before events' },
      { type: 'claim', cls: 'I', text: 'Before counting anything, cut the game into situations. Three questions are enough at first: in which [[zones|zone]] is the puck; who has [[possession]], or is it loose; and what is the [[strength-state|strength]] on the ice. A count means something only within a situation: ten shots at five against four are not ten shots at five against five.' },
      { type: 'claim', cls: 'E', sources: [LAF], text: 'Lafontaine, Lamontagne and Lockwood filmed ten junior and university games with six cameras, one per position, and coded skills by play condition — even strength, power play, penalty killing. Condition had the largest effect on how often skills occurred; but because “the time spent in each of the conditions was not tabulated”, the authors warn that the differences may only reflect more time in one condition (Lafontaine et al. 1998).' },
      { type: 'task', taskId: `${C}.lafontaine-caution` },
      { type: 'claim', cls: 'I', sources: [LAF], text: 'That is the first rule of the method: record how long each situation lasted, not only what happened in it. Without the time a count cannot be turned into a rate.' },
      { type: 'task', taskId: `${C}.segment` },
    ],
  },
  {
    id: `${C}.2-defining-events`, courseId: C, mode: 'lecture', title: 'Defining What You Count', minutes: 40,
    summary: 'Performance indicators and notation; the operational definition of an event; and the line between what was seen and what was concluded.',
    concepts: ['performance-indicator', 'operational-definition', 'observation-and-inference', 'video-coding'],
    blocks: [
      { type: 'claim', cls: 'E', sources: [HF], text: 'Notational analysis is, in its publisher’s words, used “by coaches and sport scientists to gather objective data on the performance of athletes”; the standard handbook has chapters on developing a notation system and on the reliability of its data (Franks & Hughes, eds., 2004).' },
      { type: 'claim', cls: 'E', sources: [HB], text: 'Hughes and Bartlett sort [[performance-indicator|performance indicators]] into general match, tactical, technical and biomechanical ones, and conclude that “comparisons of data are vital”: a number of shots means little until it is set against the opponent’s, a norm, or the total (2002).' },
      { type: 'heading', text: 'An event you could hand to someone else' },
      { type: 'claim', cls: 'I', text: 'An [[operational-definition]] says how to decide, at the moment of watching, whether an event happened and which category it falls in. “A good pass” is not one. “A pass that reaches a teammate’s stick without touching an opponent, with the time and the zone it was made in” is closer: two observers could disagree about it only at the edges.' },
      { type: 'claim', cls: 'E', sources: [BRACKO], text: 'Bracko and colleagues built a “two-tiered slow-motion observational protocol” for NHL forwards with fifteen timed and twelve counted skating characteristics; with it they found that the forwards spent the largest share of their time, 39.0%, in a two-foot glide (n = 12; Bracko et al. 1998).' },
      { type: 'claim', cls: 'E', sources: [OD07], text: 'Precise definitions help, but O’Donoghue warns that a precise operational definition “does not guarantee good reliability”: the only test is whether observers actually agree (2007).' },
      { type: 'task', taskId: `${C}.definition-precise` },
      { type: 'heading', text: 'What you saw and what you think' },
      { type: 'claim', cls: 'I', text: '[[observation-and-inference|Observation and inference]] belong in separate sentences. “The left defenceman stepped up at the blue line; the attacker went past him on the outside; a shot followed from the right circle” can be checked against the film. “He was caught pinching” is a judgement about intent and risk. Both are worth writing, but the reader must be able to tell them apart.' },
      { type: 'task', taskId: `${C}.observed-or-inferred` },
      { type: 'claim', cls: 'E', sources: [MACK], text: 'A critical review of performance analysis in football points to the same weakness at research scale: how variables are defined and classified bears directly on reliability and validity, and much of the literature has emphasised predicting results over understanding play (Mackenzie & Cushion 2013).' },
    ],
  },
  {
    id: `${C}.3-second-observer`, courseId: C, mode: 'lecture', title: 'Would Another Observer Agree?', minutes: 40,
    summary: 'Inter- and intra-observer reliability; percent agreement and why it is not enough; kappa as an idea; a hockey example of trained and untrained raters; and how to build an instrument step by step.',
    concepts: ['inter-observer-reliability', 'systematic-observation', 'video-coding', 'reproducibility'],
    blocks: [
      { type: 'claim', cls: 'I', text: '[[inter-observer-reliability|Inter-observer reliability]] asks whether two observers recording the same play write down the same thing; intra-observer reliability, whether one observer does so twice. Both are checked event by event, not by comparing totals: two observers can both count twelve entries and agree on none of them.' },
      { type: 'formula', cls: 'M', text: 'κ = (p₀ − pₑ) / (1 − pₑ)', where: 'p₀ the share of events on which the two observers agree; pₑ the share on which they would agree by chance, from how often each uses each category. κ = 1 is perfect agreement, κ = 0 is no better than chance.' },
      { type: 'claim', cls: 'I', sources: [LANDIS], text: 'Kappa-type statistics are the usual measure for categories; Landis and Koch developed them for several observers (1977). The Academy has read only the abstract of that paper and does not print the verbal benchmarks commonly attributed to it.' },
      { type: 'claim', cls: 'E', sources: [JAMES], text: 'James, Taylor and Stanley recommend checking an analyst against a “gold standard coding” and, for categorical events, treating a Yule’s Q of 0.95 or above as acceptable (2007).' },
      { type: 'claim', cls: 'E', sources: [OD07], text: 'O’Donoghue adds two warnings: some reliability statistics give apparently good values “even when observations are not even looking at the same match”, and an observer agreeing with himself cannot show that a system is objective (2007).' },
      { type: 'task', taskId: `${C}.james-threshold` },
      { type: 'heading', text: 'A hockey example' },
      { type: 'claim', cls: 'E', sources: [HUTCH], text: 'Hutchison, Comper and Meeuwisse had two untrained and two expert raters code 25 videos of NHL concussions with a checklist of fifteen factors. For the untrained raters 8 of 15 factors reached a kappa of 0.6 or higher, for the experts 11 of 15; two experts then coded 174 events with over 80% agreement and kappa above 0.65 on every factor (2014).' },
      { type: 'task', taskId: `${C}.hutchison-class` },
      { type: 'heading', text: 'Building an instrument' },
      { type: 'claim', cls: 'E', sources: [BREWER], text: 'Brewer and Jones set out five stages for a new [[systematic-observation]] instrument, developed with elite rugby coaches: train the observers; identify the behaviours from what is actually seen; have experts judge the categories; test agreement between observers; and test each observer against himself later (2002).' },
      { type: 'claim', cls: 'E', sources: [OD10], text: 'O’Donoghue’s methods text places “testing a system for reliability” between developing the system and analysing its data: before the numbers are used, not after (2010).' },
    ],
  },
  {
    id: `${C}.4-seminar-one-pair-of-eyes`, courseId: C, mode: 'seminar', title: 'One Pair of Eyes', minutes: 30,
    summary: 'Much of what is said about hockey rests on one observer watching once — a broadcaster, a scout, a fan, you. When is that enough?',
    concepts: ['inter-observer-reliability', 'observation-and-inference', 'video-coding'],
    blocks: [
      { type: 'positions', question: 'Can a count made by a single observer be trusted?',
        positions: [
          { label: 'Not until it is checked', cls: 'E', sources: [OD07, JAMES, HUTCH], argument: 'Agreement is an empirical question and often fails: even trained raters coding NHL video did not reach good kappa on every factor, and precise definitions do not guarantee reliability. A count that no second observer has checked is a hypothesis about the game.' },
          { label: 'Yes, for some events', cls: 'I', sources: [HUTCH], argument: 'Goals, penalties and face-offs leave little room for disagreement; entries, passes and pressure leave much. Trust should follow the definition: a single count of goals is fine, a single count of “good defensive plays” is not.' },
          { label: 'Trust the method, not the observer', cls: 'I', sources: [BREWER, OD10], argument: 'The question is badly put. An observer who has been tested against a standard, with a written definition, can work alone afterwards; what cannot be trusted is an untested scheme, however many people use it.' },
        ],
        prompt: 'Take a position in 200–300 words. Name one hockey event you would trust a single observer to count and one you would not, and say what makes the difference.' },
      { type: 'task', taskId: `${C}.write-definition` },
    ],
  },
  {
    id: `${C}.5-lab-code-twice`, courseId: C, mode: 'laboratory', title: 'Code It Twice', minutes: 150,
    summary: 'Write a definition, code one period of a game with it in the Video Analysis Studio, code it again (or have someone else do so), and compare event by event.',
    concepts: ['video-coding', 'inter-observer-reliability', 'operational-definition', 'systematic-observation'],
    blocks: [
      { type: 'prose', text: 'You need a recording of a game on your own computer; the Studio reads it locally and stores only your markers. Choose one event type — a zone entry, a shot attempt, a change — and write its definition before you start.' },
      { type: 'lab', lab: 'lab-video', title: 'Code one period', brief: 'Mark every event of your type with its time, team and category. Save the project. Then code the same period again without looking at the first pass — a few days later, or by a second person.' },
      { type: 'lab', lab: 'gamelog', title: 'Or live, with the Game Log', brief: 'Without a recording: two people watch the same game, each with a Game Log at level 3, and count entries carried and dumped per period. Compare the counts period by period, and say why totals that agree can still hide disagreement.' },
      { type: 'task', taskId: `${C}.coded-twice` },
    ],
  },
];
