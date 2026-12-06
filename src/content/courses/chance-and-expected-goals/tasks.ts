import type { Task } from '../../schema.ts';
import { CLASS_CHOICES, classChoice } from '../../classes.ts';

/**
 * HAD 201 — tasks. Eighteen recall items ported from the sibling build's ANA 201 (answers recomputed; one
 * classification changed because the Library holds its source in full) and six pieces of written or applied work.
 */
const C = 'chance-and-expected-goals';
const TF = ['True', 'False'];

export const tasks: Task[] = [
  /* ---------- recall ---------- */
  {
    id: `${C}.se-400`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['standard-error', 'sample-size'],
    prompt: 'A team of exactly average talent (p = 0.5) has been on the ice for 400 shot attempts by both sides together. What is the standard error of its observed shot share, in percentage points?',
    numeric: { value: 2.5, tolerance: 0.05, unit: 'percentage points' },
    explanation: 'SE = √(p(1 − p)/n) = √(0.25/400) = 0.025, or 2.5 percentage points. An observed share of 52 % after 400 attempts is well within one standard error of average and is no evidence of superiority.',
  },
  {
    id: `${C}.four-times`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['sample-size', 'standard-error'],
    prompt: 'A statistic has a standard error of 4 percentage points after 20 games. Roughly how many games are needed to bring it down to 2 points, if events accumulate at the same pace?',
    choices: ['80 games', '40 games', '30 games', '400 games'],
    answer: 0,
    explanation: 'The standard error falls with the square root of the number of events, so halving it takes four times the sample: 80 games. Doubling to 40 games reduces it only by √2, to about 2.8 points.',
  },
  {
    id: `${C}.regress-58`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['regression-to-the-mean', 'split-half-reliability'],
    prompt: 'A statistic has reliability r = 0.25 at the sample size in question, and the league mean is 50 %. A team shows 58 %. What is the best estimate of its true talent, in per cent?',
    numeric: { value: 52, tolerance: 0.1, unit: '%' },
    explanation: 'm + r(x − m) = 50 + 0.25 × 8 = 52 %. Three quarters of the observed excess is expected to be chance. Not 50, because some of the excess is talent; not 58, because most of it is not.',
  },
  {
    id: `${C}.zero-correlation`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['split-half-reliability', 'signal-and-noise'],
    prompt: 'Across the teams of a league, a statistic computed on odd-numbered games correlates at about zero with the same statistic computed on even-numbered games. What may be concluded?',
    choices: [
      'At that sample size the statistic is dominated by chance; differences in talent, if any, cannot be seen in it.',
      'No team has any talent for what the statistic measures.',
      'The statistic was recorded incorrectly.',
      'Teams with high values in odd games are due for low values in even games.',
    ],
    answer: 0,
    explanation: 'The halves share only talent, so a zero correlation means talent differences are invisible at that sample size. It does not prove they are absent: a larger sample might reveal them. “Due” would require a negative correlation, which chance does not produce.',
  },
  {
    id: `${C}.pdo-class`, format: 'evidence-classification', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['pdo', 'regression-to-the-mean', 'evidence-classes'],
    prompt: 'Which evidence class does this statement belong to? “In the Workbench’s simulated league, with every team given the same shooting and save talent, first-half PDO is uncorrelated with second-half PDO.”',
    choices: CLASS_CHOICES, answer: classChoice('M'),
    explanation: 'It is the output of a simulation, true of the model under its settings. No league data are involved. Whether real teams resemble the simulated ones depends on how much they truly differ in shooting and goaltending — an empirical quantity the simulator cannot supply.',
  },
  {
    id: `${C}.predict-class`, format: 'evidence-classification', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['predictive-validity', 'evidence-classes'], sources: ['topic-predictive-validity-jlikens-2011'],
    prompt: 'As the Library’s records stand, which evidence class does this statement belong to? “In samples of a few dozen games, a team’s shot-attempt share with the score tied predicted its future even-strength goal ratio better than its past goal ratio did (NHL, 2007-08 to 2009-10).”',
    choices: CLASS_CHOICES, answer: classChoice('S'),
    explanation: 'It reports a pattern of correlations in league data, from a weblog analysis the Library holds in full: a statistical association, with that source’s limits (three seasons, no intervals, not peer-reviewed). It is not H, because the data exist and were read; not E in the full sense, because it is an unreviewed analysis of association; and not K, because nothing about why is established.',
  },
  {
    id: `${C}.logit-z`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['logistic-regression', 'expected-goals'],
    prompt: 'A fitted logistic regression gives a certain shot the value z = −2.0. What goal probability does the model assign to it, in per cent?',
    numeric: { value: 11.9, tolerance: 0.2, unit: '%' },
    explanation: 'p = 1/(1 + e^(−z)) = 1/(1 + e²) = 1/8.39 ≈ 0.119. z is the log of the odds, not the probability: odds of e^(−2) ≈ 0.135 to 1 correspond to about 11.9 %.',
  },
  {
    id: `${C}.xg-sum`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['expected-goals', 'shot-quality'],
    prompt: 'In one game a model rates a team’s shots as follows: 12 shots at 0.03 each, 6 at 0.09 and 2 at 0.25. How many expected goals did the team generate?',
    numeric: { value: 1.4, tolerance: 0.01, unit: 'goals' },
    explanation: '12 × 0.03 + 6 × 0.09 + 2 × 0.25 = 0.36 + 0.54 + 0.50 = 1.40. The two best chances contribute more than the twelve worst — exactly what a raw count of 20 shots conceals.',
  },
  {
    id: `${C}.calibrated-means`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['calibration'],
    prompt: 'Which finding shows that an expected-goals model is well calibrated?',
    choices: [
      'On shots it was not fitted on, the shots rated near 5 %, 10 % and 20 % were goals about 5 %, 10 % and 20 % of the time.',
      'On the shots it was fitted on, its total expected goals equal the total goals.',
      'It gives goals higher numbers than non-goals most of the time.',
      'It uses more features than a rival model.',
    ],
    answer: 0,
    explanation: 'Calibration means the predicted probabilities match observed frequencies bin by bin, tested on unseen shots. Agreement of totals on the fitting data is guaranteed for a logistic regression with an intercept. Ranking goals above non-goals is discrimination, a different property; the number of features is not a measure of quality.',
  },
  {
    id: `${C}.omitted-pass`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['omitted-variable', 'shot-quality'],
    prompt: 'An expected-goals model has no feature for whether a shot followed a pass across the slot, although such shots truly score more often. A team takes an unusually large share of its shots after such passes. What will the record show?',
    choices: [
      'The team scores more than its expected goals persistently, and the surplus may be misread as luck or finishing skill.',
      'The team scores more than its expected goals in some seasons and less in others, averaging out.',
      'The model’s total expected goals for the whole league exceed total goals.',
      'Nothing: a model calibrated over all shots is correct for every team.',
    ],
    answer: 0,
    explanation: 'The model gives each shot the average probability for its location — too low after a pass — so a team rich in such shots is under-predicted every season. It does not average out, because the cause is systematic. League totals still agree, since the model is calibrated overall; overall calibration does not make it right for subsets.',
  },
  {
    id: `${C}.weighted-class`, format: 'evidence-classification', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['expected-goals', 'evidence-classes'], sources: ['topic-predictive-validity-macdonald-2012'],
    prompt: 'Which evidence class does this statement belong to? “Macdonald, Lennon and Sturdivant report that statistics based on their shot-probability model ‘perform well, but not better than traditional statistics’ as indicators of future performance.”',
    choices: CLASS_CHOICES, answer: classChoice('E'), alsoAccept: [classChoice('S')],
    explanation: 'It is the reported finding of a study whose abstract the Library holds: scientific evidence of the strength its design allows (a preprint; seasons and samples not given in the abstract). S is also accepted, since the finding concerns association with future performance. It is not a model output of the Academy’s, and not an interpretation.',
  },
  {
    id: `${C}.auc-not-calibration`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['calibration', 'logistic-regression'],
    prompt: 'True or false: a shot model with a high AUC, such as 0.807, must be well calibrated.',
    choices: TF, answer: 1,
    explanation: 'False. AUC measures ranking: how often a goal is rated above a non-goal. Calibration measures whether the probabilities themselves are right. Halving every prediction leaves the AUC unchanged and makes every probability wrong.',
  },
  {
    id: `${C}.two-minutes`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['poisson-scoring'],
    prompt: 'A team with its goaltender pulled scores as a Poisson process at 0.07 goals per minute. What is the probability, in per cent, that it scores at least once in the last two minutes?',
    numeric: { value: 13.1, tolerance: 0.2, unit: '%' },
    explanation: '1 − e^(−λt) = 1 − e^(−0.14) ≈ 0.131. Rate times time, 14 %, is the expected number of goals, not the probability of at least one; the two are close only while the product is small.',
  },
  {
    id: `${C}.race-share`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['pulling-the-goaltender', 'poisson-scoring'],
    prompt: 'With its goaltender pulled, a trailing team scores at 0.07 goals per minute and its opponent at 0.15. If a goal is scored, what is the probability, in per cent, that the trailing team scored it?',
    numeric: { value: 31.8, tolerance: 0.2, unit: '%' },
    explanation: 'In a race between independent Poisson processes the next goal belongs to a team in proportion to its rate: 0.07/0.22 ≈ 31.8 %. Pulling makes the trailing team the underdog of the race; it is worth doing only because it also makes the race much faster.',
  },
  {
    id: `${C}.why-differ`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['pulling-the-goaltender', 'decision-under-uncertainty'], sources: ['washburn-1991-pulling-goalie', 'asness-2018-pulling-goalie'],
    prompt: 'Washburn (1991) finds pull times of about two to four minutes when down one goal; Asness and Brown (2018) find 5:40. According to the lecture, what is the main reason for the difference?',
    choices: [
      'The scoring rates fed into the models differ; lower rates imply an earlier pull.',
      'One model is right and the other contains an error of method.',
      'Washburn maximises the probability of winning and Asness and Brown expected points, and that choice accounts for nearly all of the gap.',
      'Asness and Brown observed real games in which early pulls succeeded.',
    ],
    answer: 0,
    explanation: 'On the Workbench’s engine each paper’s own inputs reproduce its own answer (2.52 against 2.47 minutes; 5:46 against 5:40), and changing the objective moves the answer by under a minute while the rates move it by about three. Neither paper observed experimental pulls; both report model outputs.',
  },
  {
    id: `${C}.now-or-never`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['decision-under-uncertainty', 'expected-value'],
    prompt: 'An analyst finds that “goaltender out for the final eleven minutes” gives the same chance of scoring first as “goaltender never out”, and concludes the goaltender should be pulled at eleven minutes. What is wrong with the reasoning?',
    choices: [
      'It compares pulling now only with never pulling; the relevant alternative is pulling later, which is better still.',
      'It uses probabilities, and a single game has only one outcome.',
      'It should have compared average goals scored, not the chance of scoring first.',
      'Nothing is wrong: eleven minutes is the optimum under those assumptions.',
    ],
    answer: 0,
    explanation: 'This is the flaw Beaudoin and Swartz record in the first paper on the question: it pulls the goaltender too early. A decision is evaluated against the best alternative, and waiting keeps the option to pull. With the same rates the instant-by-instant rule gives about five minutes.',
  },
  {
    id: `${C}.pull-class`, format: 'evidence-classification', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['pulling-the-goaltender', 'evidence-classes'], sources: ['asness-2018-pulling-goalie'],
    prompt: 'Which evidence class does this statement belong to? “For two average teams at full strength, the optimal time to pull the goaltender when down one goal is with 5:40 remaining.”',
    choices: CLASS_CHOICES, answer: classChoice('M'), alsoAccept: [classChoice('E')],
    explanation: 'The figure is the output of Asness and Brown’s dynamic programme under stated assumptions (constant probabilities from 2015-16, evenly matched teams): true of the model, not observed in games. E is accepted because it is reported in a paper the Library holds, but M keeps in view that no team was observed pulling at 5:40 and gaining by it.',
  },
  {
    id: `${C}.tie-value`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['expected-value'], rules: ['nhl.points.system'],
    prompt: 'A team trailing by one goal estimates that a certain policy gives it a 20 % chance of tying the game before time expires. Suppose that after a tie it wins the extra point half the time. Under NHL regular-season scoring, how many standings points does the policy yield on average?',
    numeric: { value: 0.3, tolerance: 0.005, unit: 'points' },
    explanation: 'A tie after regulation is worth one point, plus the second when the team wins in overtime or the shootout: 1 + 0.5 × 1 = 1.5 on average. A regulation loss is worth nothing. 0.20 × 1.5 + 0.80 × 0 = 0.30 points. The calculation ignores the small chance of scoring twice.',
  },

  /* ---------- written and applied work ---------- */
  {
    id: `${C}.explain-regression`, format: 'statistical-interpretation', grading: 'rubric', kind: 'open', level: 2,
    concepts: ['regression-to-the-mean', 'split-half-reliability', 'standard-error'],
    minWords: 200,
    prompt: 'A newspaper reports that a team with a 60 % goal share after 15 games is “the class of the league”. In about 250 words, explain to its readers what that figure can and cannot support, using the standard error, reliability and regression to the mean, and one measured number from the Library with its source and limits.',
    rubric: [
      { id: 'noise', criterion: 'Chance quantified', max: 2, full: 'A standard error computed for a plausible number of goals, with the binomial premise stated.', partial: 'Chance mentioned without a number.' },
      { id: 'regress', criterion: 'Regression applied', max: 3, full: 'Applies m + r(x − m) with a stated r and says where r comes from (illustrative or measured).', partial: 'Says “regress to the mean” without the formula or r.' },
      { id: 'source', criterion: 'Evidence typed', max: 2, full: 'Cites a measured reliability (e.g. goal ratio 0.417 over 40 games, 2007-10, weblog) with its class and limits.', partial: 'Cites a figure without its sample or class.' },
    ],
    examinerNotes: 'topic-predictive-validity-jlikens-2011-shots-fenwick-corsi (full text, weblog): 40/40 split-half reliability Corsi Tied 0.774, Fenwick Tied 0.731, Shots Tied 0.689, goal ratio 0.417; NHL 2007-10. 15 games give roughly 80 goals at 5-on-5 for both sides: SE ≈ 5.6 points at p = 0.5. Reward a student who notes that a 15-game reliability is lower than the 40-game figure.',
  },
  {
    id: `${C}.seminar-position`, format: 'conceptual-explanation', grading: 'rubric', kind: 'open', level: 2,
    concepts: ['predictive-validity', 'expected-goals', 'omitted-variable'],
    minWords: 250,
    prompt: 'Take one of the seminar’s two questions and argue a position in about 300–400 words. State the strongest objection from another position and answer it. Type every statement you rely on, and give the sample behind each empirical one.',
    rubric: [
      { id: 'position', criterion: 'A clear, defended position', max: 3, full: 'States a position precisely and argues it from the course’s formulas and sources.', partial: 'A position, loosely argued.' },
      { id: 'objection', criterion: 'Objection answered', max: 3, full: 'States the strongest competing position fairly and answers it on its merits.', partial: 'An objection named but not answered, or a straw man.' },
      { id: 'typing', criterion: 'Evidence typed within its limits', max: 3, full: 'Every claim typed; samples given (2007-10 weblog; ten seasons with one held out; 210 team-seasons; 517 games); access levels respected.', partial: 'Typing present but inconsistent, or a weblog treated as peer-reviewed.' },
    ],
    examinerNotes: 'topic-predictive-validity-jlikens-2011 (full text, weblog; 20→60 games: Corsi Tied 0.392 vs EV goal ratio 0.239 for future EV goal ratio). topic-predictive-validity-found-2016 (full text; whole seasons; goal differential predicted 2015-16, F(1,28) = 12.29; shot differential p = 0.077). sprigings-2015-expected-goals (full text, weblog; shooting % stabilises ~375 shots forwards, 275 defencemen; xG ≈ CF% at 20 games, better after; figures as images). Omitted-variable mechanism from Lecture 2.',
  },
  {
    id: `${C}.lab-report`, format: 'statistical-interpretation', grading: 'rubric', kind: 'open', level: 4, lab: 'lab-analytics',
    concepts: ['split-half-reliability', 'calibration', 'omitted-variable', 'pulling-the-goaltender'],
    minWords: 250,
    prompt: 'Report the laboratory session: for each of the three investigations, the set-up (seed, settings, saved and named), the numbers you read, the formula that predicts them, and any discrepancy with an explanation. Finish with the single input on which each conclusion depends most.',
    rubric: [
      { id: 'reliability', criterion: 'Half signal', max: 3, full: 'Games to r = 0.5 for three statistics, with a prediction from n/(n + σ²noise/σ²talent) for at least one changed spread.', partial: 'Numbers without prediction.' },
      { id: 'calibration', criterion: 'The hidden pass', max: 3, full: 'Held-out calibration for pass and non-pass shots, direction of the error, and the change in the distance coefficient.', partial: 'Overall calibration only.' },
      { id: 'pull', criterion: 'Sensitivity of the pull', max: 2, full: 'A table of pull times for ±50 % changes in the two rates, with the more influential rate identified.', partial: 'One rate varied.' },
      { id: 'honesty', criterion: 'Model status', max: 2, full: 'States that all of it is simulation or model output (M), with seed and settings, and that no league number was produced.', partial: 'Model status mentioned without settings.' },
    ],
    examinerNotes: 'Pull model with rates 2.34/2.34/4.248/9.288 per 60 and tie 0.75: 5:46 down one, 11:41 down two; tie 1.0: 5:30; tie 0.5: 6:19; all rates doubled: about 2:53. Reliability results depend on the seed and settings; credit consistency with the formula, not particular values.',
  },
  {
    id: `${C}.critique`, format: 'literature-critique', grading: 'rubric', kind: 'open', level: 5,
    concepts: ['predictive-validity', 'pulling-the-goaltender', 'expected-goals'],
    sources: ['topic-predictive-validity-jlikens-2011', 'topic-predictive-validity-found-2016', 'asness-2018-pulling-goalie', 'beaudoin-2010-pulling-goalie'],
    minWords: 300,
    prompt: 'Four works carry most of this course’s empirical weight: the Objective NHL post of 17 March 2011, Found 2016, Asness and Brown 2018 and Beaudoin and Swartz 2010. For each, say what it measured or modelled, on what data, and what it can and cannot support. Then say what single new analysis would most change the course, and how you would do it with data you may lawfully download.',
    rubric: [
      { id: 'accuracy', criterion: 'What each work did', max: 4, full: 'Accurate data, method and target for all four, with kind and status (weblog, journal, working paper; author’s copy).', partial: 'Two or three accurate.' },
      { id: 'limits', criterion: 'What each can and cannot support', max: 3, full: 'Three seasons, no intervals (Objective NHL); raw whole-season shot differential, one held-out season (Found); one season, 2,206 selected minutes, a model (Asness); unpublished rates, opponent with same strategy (Beaudoin).', partial: 'Limits generic.' },
      { id: 'proposal', criterion: 'The analysis proposed', max: 3, full: 'A specific replication or extension (e.g. the 20-game comparison on recent seasons with intervals; extra-attacker rates with standard errors) with data source and its terms.', partial: 'A proposal without data or method.' },
    ],
    examinerNotes: 'topic-predictive-validity-jlikens-2011 (full text; NHL 2007-10; 1000 random splits; Corsi Tied best at all sample sizes for future win%; reversed in 2009-10 at 60-70 games). topic-predictive-validity-found-2016 (full text; ten seasons 2005-06 to 2014-15, 2015-16 held out; F(1,28) = 12.29 vs 3.37, p = 0.077). asness-2018-pulling-goalie (full text main body; 2015-16; 0.65/1.18/2.58 % per 10 s; 2,206 minutes; 5:40, 11:40). beaudoin-2010-pulling-goalie (authors’ copy, full text; 2007-08; 652.4 minutes at 6-on-5; 84.7 vs 83.7 points; rates not published).',
  },
  {
    id: `${C}.oral`, format: 'oral-examination', grading: 'rubric', kind: 'open', level: 2,
    concepts: ['standard-error', 'calibration', 'omitted-variable', 'pulling-the-goaltender'],
    minWords: 150,
    prompt: 'Answer briefly, as if aloud: (1) Why do shot-based statistics “stabilise sooner”? (2) Why does agreement of total expected goals with total goals prove nothing? (3) How can a calibrated model be wrong for one team every season? (4) Why is “pull now or never” the wrong comparison?',
    rubric: [
      { id: 'se', criterion: 'Stabilising', max: 2, full: 'More events, SE ∝ 1/√n; precision is not prediction.', partial: 'Says “more data” without the square root.' },
      { id: 'total', criterion: 'Totals', max: 2, full: 'Guaranteed in-sample for a logistic model with an intercept; the test is binned calibration on unseen shots.', partial: 'Half the point.' },
      { id: 'omitted', criterion: 'Omitted variable', max: 2, full: 'A feature the model lacks, common in that team’s shots, produces a persistent surplus.', partial: 'Says “bad model” without the mechanism.' },
      { id: 'now', criterion: 'Now or never', max: 2, full: 'The alternative to pulling now is pulling later; the instant rule compares marginal gain and loss.', partial: 'States the error without the alternative.' },
    ],
    examinerNotes: 'See Lectures 1–3. beaudoin-2010-pulling-goalie (full text) records the Morrison 1976 flaw (comparing pull at t with never), pointed out by Morrison and Wheat 1986.',
  },
  {
    id: `${C}.research-stability`, format: 'research-assignment', grading: 'rubric', kind: 'open', level: 5, lab: 'lab-analytics',
    concepts: ['split-half-reliability', 'predictive-validity', 'sample-size'],
    minWords: 400,
    prompt: 'Replicate, on data you have downloaded yourself under its terms, the twenty-game comparison of Lecture 1: does shot-attempt share over n games predict goal share over a disjoint set of games better than goal share does, and up to what n? State in advance the seasons, the definition of each statistic, the number of random splits, how you will report uncertainty, and the result that would contradict the 2011 analysis. A pilot in the Workbench’s Data tab is welcome and is reported as a pilot.',
    rubric: [
      { id: 'design', criterion: 'Design', max: 3, full: 'Disjoint samples, several n, many random splits, stated definitions (score state, strength).', partial: 'One split or one n.' },
      { id: 'uncertainty', criterion: 'Uncertainty', max: 3, full: 'Intervals for the correlations or their difference (e.g. by bootstrap over teams).', partial: 'Point estimates only.' },
      { id: 'criterion', criterion: 'Refutation criterion', max: 2, full: 'A result fixed in advance that would count against the 2011 finding.', partial: 'Criterion stated after the fact.' },
      { id: 'data', criterion: 'Data and terms', max: 2, full: 'Names the source, its licence or terms, and keeps raw data off any shared repository.', partial: 'Source named without terms.' },
    ],
    examinerNotes: 'Reference: topic-predictive-validity-jlikens-2011 (NHL 2007-10; 20→60: 0.392 vs 0.239 for future EV goal ratio). The Big Data Cup and SportsDataverse sources are the user’s own downloads; nothing is bundled with the Academy.',
  },
];
