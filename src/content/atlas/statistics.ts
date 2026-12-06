import type { Concept } from '../schema.ts';

/** Atlas — first statistics (course `first-statistics`, HAD 101). */
export const concepts: Concept[] = [
  {
    id: 'goals-and-assists', name: 'Goals, assists and points', de: 'Tore und Vorlagen', department: 'analytics', cls: 'R',
    rules: ['nhl.goal.definition', 'iihf.goal.definition'],
    definition: 'A goal is scored when the puck is put between the posts, below the crossbar and entirely across the goal line by an attacker’s stick. Assists and points are the scorer’s bookkeeping built on that event; the Academy has not yet verified the rule text that governs the award of assists and prints no detail of it.',
    relations: [
      { type: 'related-to', to: 'plus-minus' },
      { type: 'measured-by', to: 'rate-statistics' },
      { type: 'related-to', to: 'shot-on-goal' },
    ],
  },
  {
    id: 'shot-on-goal', name: 'Shot on goal', de: 'Torschuss', department: 'analytics', cls: 'C',
    definition: 'By scorers’ convention, a shot attempt that either scores or is stopped by the goaltender: saves plus goals. Attempts that miss the net or are blocked by a skater are not shots on goal.',
    relations: [
      { type: 'instance-of', to: 'shot-attempt' },
      { type: 'prerequisite-of', to: 'shooting-percentage' },
      { type: 'prerequisite-of', to: 'save-percentage' },
    ],
  },
  {
    id: 'shot-attempt', name: 'Shot attempt', de: 'Schussversuch', department: 'analytics', cls: 'F',
    sources: ['schuckers-2013-thor', 'macdonald-2012-ridge-plus-minus'],
    definition: 'Any attempt to shoot the puck at the goal, whatever became of it: goal, save, miss or block. The NHL’s real-time scoring records shots, missed shots and blocked shots as separate events.',
    relations: [
      { type: 'measured-by', to: 'corsi' },
      { type: 'measured-by', to: 'fenwick' },
      { type: 'related-to', to: 'possession' },
    ],
  },
  {
    id: 'corsi', name: 'Corsi', de: 'Corsi', department: 'analytics', cls: 'F',
    sources: ['macdonald-2012-ridge-plus-minus'],
    definition: 'The count of all shot attempts: shots on goal, missed shots and blocked shots. Usually quoted as a share, attempts for divided by attempts for and against.',
    relations: [
      { type: 'related-to', to: 'fenwick' },
      { type: 'related-to', to: 'score-effects' },
      { type: 'related-to', to: 'possession' },
    ],
  },
  {
    id: 'fenwick', name: 'Fenwick', de: 'Fenwick', department: 'analytics', cls: 'F',
    sources: ['macdonald-2012-ridge-plus-minus'],
    definition: 'The count of unblocked shot attempts: shots on goal and missed shots, leaving blocked shots out.',
    relations: [
      { type: 'related-to', to: 'corsi' },
      { type: 'related-to', to: 'expected-goals' },
    ],
  },
  {
    id: 'shooting-percentage', name: 'Shooting percentage', de: 'Trefferquote', department: 'analytics', cls: 'M',
    definition: 'Goals divided by shots on goal. Because goals are scarce, the percentage over a short stretch is dominated by chance: over n shots with scoring chance p its standard deviation is √(p(1−p)/n).',
    relations: [
      { type: 'related-to', to: 'save-percentage' },
      { type: 'prerequisite-of', to: 'pdo' },
      { type: 'related-to', to: 'sample-size' },
    ],
  },
  {
    id: 'save-percentage', name: 'Save percentage', de: 'Fangquote', department: 'analytics', cls: 'I',
    sources: ['schuckers-2011-digr'],
    definition: 'Saves divided by shots on goal against. It is credited to the goaltender but also depends on the defence in front of him and on the difficulty of the shots he faces.',
    relations: [
      { type: 'related-to', to: 'shooting-percentage' },
      { type: 'prerequisite-of', to: 'pdo' },
      { type: 'related-to', to: 'goaltender' },
    ],
  },
  {
    id: 'pdo', name: 'PDO', de: 'PDO', department: 'analytics', cls: 'C',
    definition: 'By analysts’ convention, a team’s shooting percentage plus its save percentage, on a scale where the league as a whole is exactly 100. Extreme values over short stretches are mostly chance and tend to move back towards 100.',
    relations: [
      { type: 'related-to', to: 'regression-to-the-mean' },
      { type: 'related-to', to: 'sample-size' },
    ],
  },
  {
    id: 'plus-minus', name: 'Plus-minus', de: 'Plus/Minus-Bilanz', department: 'analytics', cls: 'C',
    definition: 'By scorers’ convention, goals scored by a skater’s team while he is on the ice minus goals scored against it, with some manpower situations excluded. The figure belongs to everyone on the ice at once and rests on a scarce event.',
    relations: [
      { type: 'related-to', to: 'goals-and-assists' },
      { type: 'related-to', to: 'sample-size' },
      { type: 'related-to', to: 'time-on-ice' },
    ],
  },
  {
    id: 'rate-statistics', name: 'Rate statistics', de: 'Ratenstatistik (pro 60 Minuten)', deCoined: true, department: 'analytics', cls: 'M',
    definition: 'A count divided by the time in which it could occur, conventionally per 60 minutes of ice time: count ÷ minutes × 60. A rate removes the advantage of playing more and must be quoted with its minutes, because a rate over little ice time is mostly noise.',
    relations: [
      { type: 'related-to', to: 'time-on-ice' },
      { type: 'related-to', to: 'sample-size' },
      { type: 'related-to', to: 'strength-state' },
    ],
  },
  {
    id: 'time-on-ice', name: 'Time on ice', de: 'Eiszeit', department: 'analytics', cls: 'F',
    sources: ['topic-shift-length-lyng-2024-nhl-toi'],
    definition: 'The playing time a skater accumulates, which the NHL’s official statistics report per game and per shift. It is the denominator of every rate statistic.',
    relations: [
      { type: 'prerequisite-of', to: 'rate-statistics' },
      { type: 'related-to', to: 'shift' },
    ],
  },
  {
    id: 'expected-goals', name: 'Expected goals', de: 'Erwartete Tore (xG)', department: 'analytics', cls: 'M',
    sources: ['macdonald-2012-expected-goals'],
    definition: 'A model’s statement of how many goals a set of events should produce on average. The name covers two different constructions: a team-level prediction of goal rate from other statistics, and a probability attached to each shot and summed. Either is a model output, never a measurement.',
    relations: [
      { type: 'related-to', to: 'measurement-vs-model' },
      { type: 'related-to', to: 'fenwick' },
      { type: 'related-to', to: 'shooting-percentage' },
    ],
  },
  {
    id: 'score-effects', name: 'Score effects', de: 'Spielstandeffekte', deCoined: true, department: 'analytics', cls: 'H',
    definition: 'The hypothesis that the score changes how teams play — a leading team shooting less, a trailing team more — so that raw shot counts depend on game state. The Academy has read no source that quantifies it and teaches it without numbers.',
    relations: [
      { type: 'related-to', to: 'corsi' },
      { type: 'related-to', to: 'strength-state' },
      { type: 'related-to', to: 'correlation-and-causation' },
    ],
  },
  {
    id: 'zone-entry-data', name: 'Zone-entry data', de: 'Zoneneintrittsdaten', deCoined: true, department: 'analytics', cls: 'E',
    sources: ['tulsky-2013-zone-entries'],
    definition: 'Hand-recorded observations of how the puck crosses the attacking blue line — carried in with possession or dumped in — merged with the play-by-play to count what follows. The reference study tracked 330 games of the 2011-12 NHL season.',
    relations: [
      { type: 'related-to', to: 'controlled-entry' },
      { type: 'related-to', to: 'dump-and-chase' },
      { type: 'related-to', to: 'correlation-and-causation' },
    ],
  },
  {
    id: 'shot-share', name: 'Shot share', de: 'Schussanteil', deCoined: true, department: 'analytics', cls: 'M',
    definition: 'A team’s shot attempts divided by all shot attempts in its games, over stated minutes and a stated strength state; 50 % means both sides attempted equally often. Because there are about ten times as many shots as goals, it is measured more precisely than goal share over the same games. Whether it predicts future results better is a separate, empirical question, answered differently by the two sources the Library holds.',
    sources: ['macdonald-2012-ridge-plus-minus', 'topic-predictive-validity-jlikens-2011', 'topic-predictive-validity-found-2016'],
    relations: [
      { type: 'related-to', to: 'corsi' },
      { type: 'related-to', to: 'goal-share' },
      { type: 'related-to', to: 'sample-size' },
    ],
  },
  {
    id: 'goal-share', name: 'Goal share', de: 'Toranteil', deCoined: true, department: 'analytics', cls: 'M',
    definition: 'A team’s goals divided by all goals in its games, over stated minutes and a stated strength state. It describes results exactly, but because goals are rare it carries a large chance component in small samples.',
    relations: [
      { type: 'related-to', to: 'shot-share' },
      { type: 'related-to', to: 'pdo' },
      { type: 'related-to', to: 'regression-to-the-mean' },
    ],
  },
  {
    id: 'poisson-scoring', name: 'Poisson scoring', de: 'Poisson-Modell der Tore', deCoined: true, department: 'analytics', cls: 'M',
    definition: 'The model in which goals arrive at a constant average rate, each independently of the last, so that the number of goals in a stretch of play has a Poisson distribution whose variance equals its mean. One season’s model fitted on these lines was found by its authors to predict “adequately”; it is an approximation, not a law of the game.',
    sources: ['buttrey-2011-nhl-scoring-rates'],
    relations: [
      { type: 'prerequisite-of', to: 'goal-share' },
      { type: 'related-to', to: 'sample-size' },
    ],
  },
  {
    id: 'predictive-validity', name: 'Predictive validity', de: 'Prognostische Validität', department: 'analytics', cls: 'I',
    definition: 'How well a statistic observed in one set of games foretells outcomes in a different set. It is a separate property from describing the games it was counted in, and it has to be measured out of sample: compute the statistic in some games, compare it with results in others.',
    sources: ['macdonald-2012-expected-goals', 'topic-predictive-validity-weissbock-2014'],
    relations: [
      { type: 'related-to', to: 'shot-share' },
      { type: 'related-to', to: 'expected-goals' },
      { type: 'related-to', to: 'reproducibility' },
    ],
  },
];
