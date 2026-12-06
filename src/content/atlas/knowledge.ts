import type { Concept } from '../schema.ts';

/** Atlas — how hockey knowledge is established (course `hockey-knowledge`, HST 110). */
export const concepts: Concept[] = [
  {
    id: 'evidence-classes', name: 'Evidence classes', department: 'studies', cls: 'M',
    definition: 'The nine labels the Academy prints on every claim — Regulation, Verified fact, Scientific evidence, Coaching convention, Statistical association, Causal explanation, Interpretation, Hypothesis, Model. Each says what supports the claim and therefore how it could be wrong. The scheme is the Academy’s own teaching construction, not a standard of the research literature.',
    relations: [
      { type: 'prerequisite-of', to: 'convention-vs-evidence' },
      { type: 'prerequisite-of', to: 'source-criticism' },
      { type: 'related-to', to: 'measurement-vs-model' },
    ],
  },
  {
    id: 'convention-vs-evidence', name: 'Convention versus evidence', department: 'studies', cls: 'I',
    definition: 'The difference between what practitioners conventionally do or teach and what has been tested against an alternative. A convention may be right; its authority is practice, not proof, and a disagreement between a convention and a study is a research question rather than a verdict.',
    relations: [
      { type: 'related-to', to: 'evidence-classes' },
      { type: 'related-to', to: 'measurement-vs-model' },
      { type: 'related-to', to: 'source-criticism' },
    ],
  },
  {
    id: 'sample-size', name: 'Sample size', de: 'Stichprobengröße', department: 'studies', cls: 'M',
    definition: 'The number of independent observations behind a figure. For a proportion observed in n trials the chance variation has standard deviation √(p(1−p)/n), so it shrinks only with the square root of n: four times the games for half the noise. This follows from the binomial model, not from any hockey data.',
    relations: [
      { type: 'prerequisite-of', to: 'regression-to-the-mean' },
      { type: 'prerequisite-of', to: 'uncertainty' },
      { type: 'related-to', to: 'base-rate' },
      { type: 'related-to', to: 'rate-statistics' },
    ],
  },
  {
    id: 'regression-to-the-mean', name: 'Regression to the mean', de: 'Regression zur Mitte', department: 'studies', cls: 'M',
    definition: 'When an observed result is talent plus chance, the most extreme results are on average those in which chance pointed the same way as talent; in a fresh sample the chance part averages zero, so the result is expected to be less extreme. Nothing “evens out”: earlier results stand, and only the expectation for new ones moves towards the average.',
    relations: [
      { type: 'related-to', to: 'sample-size' },
      { type: 'prerequisite-of', to: 'pdo' },
      { type: 'related-to', to: 'uncertainty' },
    ],
  },
  {
    id: 'correlation-and-causation', name: 'Correlation and causation', de: 'Korrelation und Kausalität', department: 'studies', cls: 'I',
    definition: 'Two things occurring together in data is an association; calling one the cause of the other needs a mechanism and the exclusion of the alternatives — reverse causation, a common cause, and selection of the cases.',
    relations: [
      { type: 'related-to', to: 'selection-bias' },
      { type: 'related-to', to: 'zone-entry-data' },
      { type: 'related-to', to: 'evidence-classes' },
    ],
  },
  {
    id: 'measurement-vs-model', name: 'Measurement versus model', department: 'studies', cls: 'I',
    definition: 'A measurement records what happened and carries error; a model computes what would happen under stated assumptions and carries those assumptions. A simulation result is exact about the model’s world and says nothing about the real one until its assumptions and inputs are checked.',
    relations: [
      { type: 'related-to', to: 'evidence-classes' },
      { type: 'related-to', to: 'expected-goals' },
      { type: 'related-to', to: 'reproducibility' },
    ],
  },
  {
    id: 'selection-bias', name: 'Selection bias', de: 'Stichprobenverzerrung', department: 'studies', cls: 'I',
    sources: ['deaner-2013-born-at-the-wrong-time'],
    definition: 'A distortion that arises when the process admitting cases to a sample is related to what is being measured. Drafted players, for example, are a sample chosen by scouts, so their records describe the choosers as well as the chosen.',
    relations: [
      { type: 'evidenced-by', to: 'relative-age-effect' },
      { type: 'related-to', to: 'correlation-and-causation' },
      { type: 'related-to', to: 'base-rate' },
    ],
  },
  {
    id: 'relative-age-effect', name: 'Relative age effect', de: 'Relativer Alterseffekt', department: 'studies', cls: 'S',
    sources: ['deaner-2013-born-at-the-wrong-time'],
    definition: 'The over-representation of players born early in the selection year. Among 2,736 Canadian-born non-goaltenders drafted into the NHL from 1980 to 2006, 36% were born in the first quarter of the year and 14.5% in the fourth, although the later-born draftees went on to reach career benchmarks more often.',
    relations: [
      { type: 'instance-of', to: 'selection-bias' },
      { type: 'related-to', to: 'base-rate' },
    ],
  },
  {
    id: 'source-criticism', name: 'Source criticism', de: 'Quellenkritik', department: 'studies', cls: 'I',
    definition: 'Asking of every source what it is, who produced it, what was actually read, and what it can therefore support. In the Academy each source record states whether the full text, only the abstract, or only the bibliographic entry was read; findings are reported only from the first two.',
    relations: [
      { type: 'related-to', to: 'evidence-classes' },
      { type: 'related-to', to: 'reproducibility' },
      { type: 'related-to', to: 'rulebook-edition' },
    ],
  },
  {
    id: 'reproducibility', name: 'Reproducibility', de: 'Reproduzierbarkeit', department: 'studies', cls: 'I',
    definition: 'A result is reproducible when someone else, given the method and the data, obtains it again. Its everyday forms are a second observer recording the same events, a model tested on data it was not fitted to, and a simulation that returns the same league from the same seed.',
    relations: [
      { type: 'related-to', to: 'source-criticism' },
      { type: 'related-to', to: 'measurement-vs-model' },
      { type: 'related-to', to: 'uncertainty' },
    ],
  },
  {
    id: 'uncertainty', name: 'Uncertainty', de: 'Unsicherheit', department: 'studies', cls: 'I',
    definition: 'The range of values reasonably compatible with the data, stated as an interval or a standard error. A figure given without its sample or interval is not a smaller claim but an unfinished one.',
    relations: [
      { type: 'related-to', to: 'sample-size' },
      { type: 'related-to', to: 'regression-to-the-mean' },
      { type: 'related-to', to: 'reproducibility' },
    ],
  },
  {
    id: 'base-rate', name: 'Base rate', de: 'Basisrate', department: 'studies', cls: 'I',
    definition: 'How often something happens in the whole relevant population, before any particular case is considered. A single case — a draft pick who did not last, a goal after a dump-in — can be judged only against that rate.',
    relations: [
      { type: 'related-to', to: 'sample-size' },
      { type: 'related-to', to: 'selection-bias' },
      { type: 'prerequisite-of', to: 'shooting-percentage' },
    ],
  },
];
