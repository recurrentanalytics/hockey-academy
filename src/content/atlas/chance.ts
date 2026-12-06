import type { Concept } from '../schema.ts';

/**
 * Chance, sample size and expected goals (HAD 201). Merged from the sibling build's ANA 201 glossary by meaning:
 * its regression-to-mean, sample-size, pdo, poisson-scoring and expected-goals were already in the Atlas and are reused.
 */
export const concepts: Concept[] = [
  {
    id: 'signal-and-noise', name: 'Signal and noise', de: 'Signal und Rauschen', department: 'analytics', cls: 'M',
    definition: 'The model in which an observed statistic is true talent plus chance. True talent is what a team would post over indefinitely many games under the same conditions; chance is everything in a finite sample that would come out differently on a replay. True talent is a construct of the model: it is never observed, and it is a fair description only while conditions stay stable.',
    relations: [
      { type: 'prerequisite-of', to: 'regression-to-the-mean' },
      { type: 'related-to', to: 'sample-size' },
    ],
  },
  {
    id: 'standard-error', name: 'Standard error', de: 'Standardfehler', department: 'analytics', cls: 'M',
    definition: 'The standard deviation of an estimate around the quantity it estimates. For a share observed over n independent events with true value p it is √(p(1 − p)/n): 5 percentage points after 100 goals at p = 0.5, about 1.6 after 1,000 shot attempts. Halving it takes four times the events.',
    relations: [
      { type: 'instance-of', to: 'uncertainty' },
      { type: 'related-to', to: 'sample-size' },
    ],
  },
  {
    id: 'split-half-reliability', name: 'Split-half reliability', de: 'Split-Half-Reliabilität', department: 'analytics', cls: 'M',
    definition: 'The correlation across teams (or players) between a statistic computed on one half of their games and the same statistic on the other half. Chance in the two halves is independent, so what the halves share is talent: the correlation estimates the share of observed variation that is real at that sample size. Franks and colleagues call the same idea “discrimination”.',
    sources: ['franks-2016-meta-analytics'],
    relations: [
      { type: 'prerequisite-of', to: 'regression-to-the-mean' },
      { type: 'related-to', to: 'predictive-validity' },
    ],
  },
  {
    id: 'shot-quality', name: 'Shot quality', de: 'Schussqualität', department: 'analytics', cls: 'M',
    definition: 'The probability that a shot becomes a goal given its circumstances — location, angle, shot type, what preceded it. It is never observed for a single shot; it is the output of a model fitted to many shots, and it is only as complete as the model’s features.',
    sources: ['ryder-2004-shot-quality', 'krzywicki-2005-shot-quality-model'],
    relations: [
      { type: 'prerequisite-of', to: 'expected-goals' },
      { type: 'measured-by', to: 'logistic-regression' },
    ],
  },
  {
    id: 'logistic-regression', name: 'Logistic regression', de: 'Logistische Regression', department: 'analytics', cls: 'M',
    definition: 'A model for a probability: a weighted sum z of features is read as the logarithm of the odds p/(1 − p), so p = 1/(1 + e^(−z)). Each coefficient β is the change in log-odds per unit of its feature; one more unit multiplies the odds by e^β. The earliest published shot-quality models in the Library are of this form.',
    sources: ['krzywicki-2005-shot-quality-model'],
    relations: [{ type: 'related-to', to: 'calibration' }],
  },
  {
    id: 'calibration', name: 'Calibration and discrimination', de: 'Kalibrierung und Trennschärfe', department: 'analytics', cls: 'M',
    definition: 'Two separate tests of a probability model. Calibration: of the events rated at 10 %, about 10 % should occur, checked bin by bin on data the model has not seen. Discrimination: how well it ranks events, usually measured by the AUC — the probability that a randomly chosen goal was rated above a randomly chosen non-goal. Halving every prediction leaves the AUC unchanged and ruins the calibration.',
    relations: [
      { type: 'related-to', to: 'expected-goals' },
      { type: 'related-to', to: 'predictive-validity' },
    ],
  },
  {
    id: 'omitted-variable', name: 'Omitted variable', de: 'Ausgelassene Variable', department: 'analytics', cls: 'M',
    definition: 'A factor that affects the outcome but is not among a model’s features. The model then gives every case the average over the omitted factor: right overall, systematically wrong for the subsets in which the factor is common, and — if the factor is correlated with an included feature — misleading about that feature’s own effect.',
    relations: [
      { type: 'related-to', to: 'expected-goals' },
      { type: 'related-to', to: 'correlation-and-causation' },
    ],
  },
  {
    id: 'expected-value', name: 'Expected value', de: 'Erwartungswert', department: 'analytics', cls: 'M',
    definition: 'The probability-weighted average of the outcomes of a choice. A decision under uncertainty is judged by its expected value against the best alternative, not by how one instance turned out.',
    relations: [{ type: 'prerequisite-of', to: 'decision-under-uncertainty' }],
  },
  {
    id: 'decision-under-uncertainty', name: 'Decision under uncertainty', de: 'Entscheidung unter Unsicherheit', department: 'analytics', cls: 'I',
    definition: 'A choice whose consequences are known only as probabilities. It is judged by the expected value of each option against the best alternative available — including the option of deciding later — and the quality of the decision is distinct from the luck of its outcome.',
    relations: [{ type: 'related-to', to: 'pulling-the-goaltender' }],
  },
  {
    id: 'pulling-the-goaltender', name: 'Pulling the goaltender', de: 'Torhüter herausnehmen', department: 'analytics', cls: 'M',
    definition: 'The decision of a trailing team to replace its goaltender with an extra attacker. It trades share for pace: the team scores faster but the opponent scores faster still. Models with Poisson scoring all place the pull well before the one minute that was customary; how far before depends chiefly on two rates measured in few, selected minutes.',
    sources: ['washburn-1991-pulling-goalie', 'beaudoin-2010-pulling-goalie', 'asness-2018-pulling-goalie'],
    relations: [
      { type: 'instance-of', to: 'decision-under-uncertainty' },
      { type: 'related-to', to: 'extra-attacker' },
      { type: 'related-to', to: 'poisson-scoring' },
    ],
  },
];
