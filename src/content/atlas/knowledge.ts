import type { Concept } from '../schema.ts';

/** Atlas — how hockey knowledge is established (course `hockey-knowledge`, HST 110). */
export const concepts: Concept[] = [
  {
    id: 'evidence-classes', name: 'Evidence classes', de: 'Evidenzklassen', department: 'studies', cls: 'M',
    definition: 'The nine labels the Academy prints on every claim — Regulation, Verified fact, Scientific evidence, Coaching convention, Statistical association, Causal explanation, Interpretation, Hypothesis, Model. Each says what supports the claim and therefore how it could be wrong. The scheme is the Academy’s own teaching construction, not a standard of the research literature.',
    relations: [
      { type: 'prerequisite-of', to: 'convention-vs-evidence' },
      { type: 'prerequisite-of', to: 'source-criticism' },
      { type: 'related-to', to: 'measurement-vs-model' },
    ],
  },
  {
    id: 'convention-vs-evidence', name: 'Convention versus evidence', de: 'Konvention und Evidenz', deCoined: true, department: 'studies', cls: 'I',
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
    id: 'measurement-vs-model', name: 'Measurement versus model', de: 'Messung und Modell', deCoined: true, department: 'studies', cls: 'I',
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
    definition: 'Asking of every source what it is, who produced it, what was actually read, and what it can therefore support. In the Academy each source record states whether the full text, only the abstract, or only the bibliographic entry was read; findings are reported only from the first two, a bibliographic-only work may be named and nothing more, and a work not found is never cited. The same applies to rule books: a value may stand in the rule text or only on a diagram, and a citation should say which.',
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
  {
    id: 'regulation-vs-convention', name: 'Regulation versus convention', de: 'Regel und Konvention', deCoined: true, department: 'studies', cls: 'I',
    definition: 'A regulation binds because a governing body has written it into a rule book, and an official enforces it; a convention is what coaches teach and name, and binds nobody. The practical test is to ask who could overrule the statement: only the body that publishes the book, or any coach on any night.',
    relations: [
      { type: 'related-to', to: 'convention-vs-evidence' },
      { type: 'related-to', to: 'evidence-classes' },
      { type: 'related-to', to: 'rulebook-edition' },
    ],
  },
  {
    id: 'sample-and-population', name: 'Sample and population', de: 'Stichprobe und Grundgesamtheit', department: 'studies', cls: 'I',
    definition: 'The population is the set of players, teams or events a conclusion is meant to describe; the sample is what was actually observed. Passing from the second to the first is an assumption, weakest where the sample is small, unusual or drawn from one season, team or level of play.',
    relations: [
      { type: 'prerequisite-of', to: 'sample-size' },
      { type: 'related-to', to: 'selection-bias' },
    ],
  },
  {
    id: 'operational-definition', name: 'Operational definition', de: 'Operationalisierung', department: 'studies', cls: 'I',
    definition: 'A definition of a quantity by the procedure used to record it, precise enough that two observers of the same play would write down the same thing. Counts built on different operational definitions of the same word — a shift with or without its stoppages — are not comparable.',
    sources: ['brocherie-2018-locomotor-activities-periods'],
    relations: [
      { type: 'prerequisite-of', to: 'video-coding' },
      { type: 'related-to', to: 'shift' },
      { type: 'related-to', to: 'inter-observer-reliability' },
    ],
  },
  {
    id: 'video-coding', name: 'Video coding', de: 'Videokodierung', deCoined: true, department: 'studies', cls: 'I',
    definition: 'Turning film into data by having an observer record defined events, each with a time and usually a player and a location. The counts are only as good as the scheme’s operational definitions and the consistency with which observers apply them; the zone-entry data of 2011-12 are an example.',
    sources: ['tulsky-2013-zone-entries'],
    relations: [
      { type: 'related-to', to: 'zone-entry-data' },
      { type: 'measured-by', to: 'inter-observer-reliability' },
    ],
  },
  {
    id: 'inter-observer-reliability', name: 'Inter-observer reliability', de: 'Beobachterübereinstimmung', department: 'studies', cls: 'I',
    definition: 'The extent to which independent observers recording the same games agree, event by event. It tests whether a coding scheme can be applied consistently, and the kind of disagreement — an omitted event or a different category — shows which counts built on the scheme are at risk. In the zone-entry study observers agreed on more than 85 % of entries, and most disagreements were omissions.',
    sources: ['tulsky-2013-zone-entries'],
    relations: [
      { type: 'related-to', to: 'reproducibility' },
      { type: 'related-to', to: 'operational-definition' },
    ],
  },
  {
    id: 'systematic-observation', name: 'Systematic observation', de: 'systematische Beobachtung', department: 'intelligence', cls: 'I',
    definition: 'Watching by a fixed procedure: defined categories, a stated unit of observation (a shift, a possession, a stoppage) and a record made the same way every time, so that another observer could repeat it. Brewer and Jones describe a five-stage process for establishing such an instrument, from observer training to inter- and intra-observer checks.',
    sources: ['brewer-2002-systematic-observation', 'hughes-2004-notational-analysis-of-sport'],
    relations: [
      { type: 'prerequisite-of', to: 'video-coding' },
      { type: 'related-to', to: 'operational-definition' },
      { type: 'measured-by', to: 'inter-observer-reliability' },
    ],
  },
  {
    id: 'performance-indicator', name: 'Performance indicator', de: 'Leistungsindikator', department: 'intelligence', cls: 'I',
    definition: 'A defined count or rate chosen to describe part of a performance, such as shots or entries per period. Hughes and Bartlett sort indicators into general match, tactical, technical and biomechanical ones and insist that a value means little until it is compared — with an opponent, a norm or a total.',
    sources: ['hughes-2002-performance-indicators'],
    relations: [
      { type: 'related-to', to: 'operational-definition' },
      { type: 'related-to', to: 'rate-statistics' },
    ],
  },
  {
    id: 'observation-and-inference', name: 'Observation and inference', de: 'Beobachtung und Schlussfolgerung', deCoined: true, department: 'intelligence', cls: 'I',
    definition: 'The difference between what was seen (“the defenceman stepped up at the blue line”) and what is concluded from it (“he was too aggressive”). An account of play keeps the two apart, so that a reader can check the observation even when disagreeing with the inference.',
    relations: [
      { type: 'related-to', to: 'convention-vs-evidence' },
      { type: 'related-to', to: 'systematic-observation' },
    ],
  },
];
