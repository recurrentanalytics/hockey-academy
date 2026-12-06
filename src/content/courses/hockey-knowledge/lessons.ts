import type { Lesson } from '../../schema.ts';

const lecture: Lesson = {
  id: 'hockey-knowledge.1-kinds-of-claim',
  courseId: 'hockey-knowledge',
  mode: 'lecture',
  title: 'Nine kinds of claim, and how to read a study',
  minutes: 60,
  summary:
    'Every statement about hockey rests on something: a rulebook, a document, a sample, a habit, an argument or a set of assumptions. The nine evidence classes name that support. The second half applies them to reading a study: sample, selection, cause, chance, uncertainty and the status of the source.',
  concepts: [
    'evidence-classes', 'convention-vs-evidence', 'sample-size', 'regression-to-the-mean', 'correlation-and-causation',
    'measurement-vs-model', 'selection-bias', 'relative-age-effect', 'source-criticism', 'reproducibility', 'uncertainty', 'base-rate',
  ],
  blocks: [
    { type: 'heading', text: 'The label before the sentence' },
    { type: 'prose', text: 'Hockey talk runs different kinds of statement together in one tone of voice. “The goal should not have counted, you have to get pucks deep, and the team that outshoots its opponent deserves to win” contains a reading of a rule, a coaching habit and a statistical claim. The Academy separates them. Every claim it prints carries one of nine [[evidence-classes|evidence classes]], and the class answers two questions: what supports this, and what would overturn it.' },

    { type: 'heading', text: 'Claims that rest on documents: R, F, E' },
    { type: 'claim', cls: 'R', rules: ['nhl.goalLine.fromEndBoards', 'nhl.blueLine.position'], text: 'NHL Rule 1.5 draws the goal line 3.35 m (11 ft) from each end of the rink and the blue lines 19.51 m (64 ft) out from the goal lines. The familiar 22.86 m (75 ft) from the end boards is the sum of the two; it appears as a dimension on the rulebook’s diagram, not in the rule text.' },
    { type: 'prose', text: 'A Regulation is true by decree, for one league and one edition. It cannot be wrong the way a measurement can; it can only be misquoted or out of date. That is why an R claim always shows league, edition and rule number.' },
    { type: 'task', taskId: 'hockey-knowledge.blue-line-sum' },
    { type: 'claim', cls: 'F', rules: ['history.montreal1875'], text: 'On 3 March 1875 two nine-man teams played an indoor game at Montreal’s Victoria Skating Rink, organised by James Creighton. It is widely counted as the first organized ice hockey game, but the claim is contested — organized games on skates are reported earlier in England — and the defensible wording is “the first organized indoor game”.' },
    { type: 'prose', text: 'A Verified fact is documented and checked, which is not the same as beyond dispute. “First” claims are the weakest kind of fact, because they depend on a definition: what counts as organized, and as hockey?' },
    { type: 'claim', cls: 'E', sources: ['lignell-2018-high-intensity-skating'], text: 'In a match analysis of 36 NHL players in one game, total distance covered was 4,606 ± 219 m, of which 2,042 ± 97 m was high-intensity skating.', note: 'Read in abstract. Sample: 36 players, one game.' },
    { type: 'prose', text: 'Scientific evidence is a finding of a study and cannot be detached from its sample. The study did not show what “NHL players” skate per game; it showed what 36 of them did in one.' },
    { type: 'task', taskId: 'hockey-knowledge.first-game-wording' },

    { type: 'heading', text: 'Claims that rest on practice and on data: C, S' },
    { type: 'claim', cls: 'C', sources: ['beaudoin-2010-pulling-goalie'], text: 'A trailing coach removes his goaltender for an extra skater late in the game. Beaudoin and Swartz describe the usual NHL practice of the 2007-08 season as about one minute remaining when down one goal and about 1:30 when down two.' },
    { type: 'prose', text: 'A convention is what practitioners do and teach. Its authority is practice, not proof ([[convention-vs-evidence]]). The question to put to it is whether anyone has tested it, and against what alternative.' },
    { type: 'claim', cls: 'S', sources: ['tulsky-2013-zone-entries'], text: 'In hand-tracked zone entries from 330 games of the 2011-12 NHL season, 5-on-5 entries with the puck carried in were followed by more than twice as many shots per entry as dump-ins: 0.53 to 0.62 against 0.22 to 0.28 across nine data sets.' },
    { type: 'prose', text: 'A Statistical association says two things occur together. It does not say why ([[correlation-and-causation]]). Carrying may be the better play; or players may carry when the defence has already given them room and dump the puck in when it has not. The table alone cannot tell these apart.' },
    { type: 'task', taskId: 'hockey-knowledge.entries-not-licensed' },

    { type: 'heading', text: 'Claims that rest on reasoning: K, I, H, M' },
    { type: 'claim', cls: 'K', sources: ['asness-2018-pulling-goalie'], text: 'Pulling the goaltender lowers a trailing team’s expected goal difference and still raises its expected standings points, because a team that is already losing gives up little if the opponent scores again.' },
    { type: 'claim', cls: 'I', sources: ['tulsky-2013-zone-entries'], text: 'From the zone-entry data the authors conclude that shot differential is driven almost entirely by neutral-zone play, because shots per entry showed essentially no repeatable difference between players within a season while entry measures did.' },
    { type: 'claim', cls: 'H', text: '“The team that has the puck more wins more” is plausible and, in the sources the Academy has read, untested. A test would need possession measured directly rather than through shots, many games, and a comparison that allows for the score.' },
    { type: 'claim', cls: 'M', sources: ['beaudoin-2010-pulling-goalie'], text: 'A simulator of NHL games, with rates estimated from the 2007-08 season and run for 4 million games, gives an average team about one more standings point per 82-game season (84.7 against 83.7) if it pulls its goaltender whenever it trails with less than three minutes left.' },
    { type: 'prose', text: 'A causal explanation gives a mechanism; an interpretation is a reading a competent person could dispute while accepting every number; a hypothesis is a claim awaiting its test; a model result is a consequence of assumptions, exact about the model’s world and silent about ours until the assumptions are checked ([[measurement-vs-model]]). The commonest error in hockey talk is promotion: a convention quoted as evidence, an association as a cause, a model output as a measurement.' },
    { type: 'task', taskId: 'hockey-knowledge.class-of-model' },

    { type: 'heading', text: 'Reading a study: who was measured?' },
    { type: 'table', cls: 'E', sources: ['lignell-2018-high-intensity-skating', 'brocherie-2018-locomotor-activities-periods', 'soberlak-2003-developmental-activities'],
      caption: 'Three verified hockey studies and their samples.',
      head: ['Study', 'Sample', 'What was recorded'],
      rows: [
        ['Lignell et al. 2018', '36 NHL players, one game', 'Skating distance by intensity'],
        ['Brocherie et al. 2018', '10 players of one national team, one World Championship game', 'Shifts averaging 85.72 ± 4.89 s including stoppages'],
        ['Soberlak & Côté 2003', 'Four 20-year-old elite players, interviewed in retrospect', 'Their sporting activities during development'],
      ] },
    { type: 'prose', text: 'None of these is a bad study; each is narrow. One game is one opponent, one score and one coach’s bench. A finding is licensed for its sample and extends to a population only by argument. The first habit of reading is to refuse to let “the players measured” silently become “players”.' },

    { type: 'heading', text: 'Selection' },
    { type: 'prose', text: 'A sample is biased when the process that admits cases is related to what is measured ([[selection-bias]]). The clearest hockey case is birth date, the [[relative-age-effect]].' },
    { type: 'claim', cls: 'S', sources: ['deaner-2013-born-at-the-wrong-time'], text: 'Among 2,736 Canadian-born non-goaltenders taken in the NHL drafts of 1980 to 2006, 36% were born in the first quarter of the year and 14.5% in the fourth. Yet 13% of first-quarter births reached 400 NHL games, against 18%, 21% and 25% for the second, third and fourth quarters; players born in the third and fourth quarters were drafted more than 40 slots later than their productivity warranted.' },
    { type: 'claim', cls: 'I', sources: ['deaner-2013-born-at-the-wrong-time'], text: 'The authors read this as selection bias against relatively younger players, one that did not decrease over the period.' },
    { type: 'prose', text: 'Two lessons. Drafted players are a sample chosen by scouts, so their records describe the choosers as well as the chosen. And the [[base-rate]] matters: even in the best quarter only a quarter of draftees reached 400 games, so no single pick can be judged without that rate.' },
    { type: 'task', taskId: 'hockey-knowledge.deaner-quarters' },

    { type: 'heading', text: 'Chance, and the pull of the average' },
    { type: 'claim', cls: 'M', text: 'Constructed example. A team wins each game with probability one half, independently, with no ties. Over n games its number of wins has standard deviation √n ÷ 2: about 1.6 wins after 10 games, 2.2 after 20, 3.2 after 40 and 4.5 after 82. As a share of games that is 15.8, 11.2, 7.9 and 5.5 percentage points. Such a team wins at least 7 of its first 10 with probability 176/1024, about 17%, so in a league of 16 identical teams two or three are expected to start 7–3 or better with no difference in ability at all.' },
    { type: 'prose', text: 'Noise falls with the square root of the [[sample-size]]: half the noise costs four times the games. Now write any record as talent plus luck. The most extreme records are, on average, those where luck pointed the same way as talent. Talent persists and luck does not, so the next stretch is expected to be less extreme. This is [[regression-to-the-mean]]. Nothing “evens out” — the earlier wins stay in the table — but fresh luck averages zero.' },
    { type: 'task', taskId: 'hockey-knowledge.coin-team-sd' },
    { type: 'claim', cls: 'E', sources: ['topic-injury-tuominen-2015-mens-international'], text: 'Over seven years of men’s IIHF World Championship tournaments and Olympic Winter Games, arenas with flexible boards and glass had a 29% lower injury risk: incidence rate ratio 0.71, 95% confidence interval 0.56 to 0.91.' },
    { type: 'prose', text: 'The honest part of that sentence is the interval ([[uncertainty]]). The data are compatible with a reduction as large as 44% or as small as 9%, and not with none. A number quoted without its sample or its interval is not a more modest claim; it is an unfinished one.' },

    { type: 'heading', text: 'Editions, and what the Academy has actually read' },
    { type: 'claim', cls: 'R', rules: ['diff.points'], text: 'The NHL awards two points for any win and one for an overtime or shootout loss; the IIHF awards three for a regulation win, two for an overtime or shootout win and one for such a loss.' },
    { type: 'prose', text: 'A rule is a fact about a book, and books are reissued ([[rulebook-edition]]). The same match is worth different points under different books, and a statistic that spans a rule change compares different games.' },
    { type: 'prose', text: 'The Research Library applies the same discipline to studies ([[source-criticism]]). A verifier looked each work up, opened it and recorded only what the page showed. Each record has a status — verified, corrected, or not found, which is never cited — and an access level: full text, abstract, or bibliographic-only. Bibliographic-only means the work exists as cited but its content was not read; the Academy may name it and reports no finding from it.' },
    { type: 'claim', cls: 'I', sources: ['barnsley-1985-hockey-success-birthdate'], text: 'The 1985 paper “Hockey success and birthdate: The relative age effect” is such a record: its existence is confirmed from later reference lists, the original could not be opened, and so the Academy prints no number from it.' },
    { type: 'prose', text: 'The last test is [[reproducibility]]: could someone else, given method and data, get the result again? In the zone-entry study two observers who tracked the same game agreed on a given entry more than 85% of the time; in the laboratory the same seed returns the same league. Before accepting any claim, ask in order: which class, which sample, selected how, measured or modelled, association or cause, how uncertain, which edition, and read or only listed.' },
    { type: 'task', taskId: 'hockey-knowledge.access-level' },
    { type: 'task', taskId: 'hockey-knowledge.classify-commentary' },
  ],
};

const seminar: Lesson = {
  id: 'hockey-knowledge.2-seminar-what-counts',
  courseId: 'hockey-knowledge',
  mode: 'seminar',
  title: 'Seminar: what counts as evidence?',
  minutes: 60,
  summary: 'Three contested questions about watching, convention and analytics, each with typed positions, followed by a written argument.',
  concepts: ['convention-vs-evidence', 'evidence-classes', 'measurement-vs-model', 'reproducibility', 'selection-bias'],
  blocks: [
    { type: 'prose', text: 'None of these questions has an agreed answer. Read each position with its class: the class tells you what kind of reply would count against it ([[evidence-classes]]).' },
    {
      type: 'positions',
      question: 'Is the “eye test” evidence?',
      positions: [
        { label: 'Yes, when it is structured', cls: 'E', sources: ['tulsky-2013-zone-entries'], argument: 'The zone-entry data set was made by people watching games and recording each entry by hand; observers who tracked the same game agreed on a given entry more than 85% of the time. Watching under a counting rule is measurement.' },
        { label: 'No, when it is an impression', cls: 'I', argument: 'An unrecorded impression has no sample, no counting rule and no second observer. Memory keeps the vivid plays. It is a reading of a game, valuable and disputable, and should be labelled as one.' },
        { label: 'Expert judgement has measurable biases', cls: 'S', sources: ['deaner-2013-born-at-the-wrong-time'], argument: 'The NHL draft is expert watching at scale, and among Canadian-born draftees of 1980 to 2006 those born in the third and fourth quarters were drafted more than 40 slots later than their productivity warranted. Judgement can be audited against outcomes.' },
      ],
      prompt: 'What would a scout have to write down for his judgement to move from I to E?',
    },
    {
      type: 'positions',
      question: 'When a convention and a study disagree, who wins?',
      positions: [
        { label: 'The study', cls: 'M', sources: ['beaudoin-2010-pulling-goalie', 'asness-2018-pulling-goalie'], argument: 'Two independent models say coaches pull the goaltender too late: a simulator finds the usual practice easily outperformed by more aggressive rules, and a dynamic-programming model puts the pull at 5:40 remaining when down one goal.' },
        { label: 'Not yet: a model is not a measurement', cls: 'I', sources: ['asness-2018-pulling-goalie'], argument: 'The second model assumes two average teams, constant scoring probabilities, no momentum and the puck in neither offensive zone. A coach decides with a particular line on the ice and the puck somewhere. The convention may encode what the model leaves out ([[measurement-vs-model]]).' },
        { label: 'Neither: the disagreement is the finding', cls: 'H', argument: 'A convention that survives against a model is a research question. It would be settled by teams that actually pull earlier, compared with otherwise similar situations in which they did not — data that the convention itself prevents from accumulating.' },
      ],
    },
    {
      type: 'positions',
      question: 'Is hockey analytics science?',
      positions: [
        { label: 'Yes, where it tests itself', cls: 'E', sources: ['macdonald-2012-expected-goals'], argument: 'Macdonald fitted a team model on the 2007-08 to 2009-10 seasons and tested it on the held-out 2010-11 season, reporting the prediction error of each competing statistic. Stated method, stated data, out-of-sample test.' },
        { label: 'Much of it is unreviewed', cls: 'I', sources: ['topic-score-effects-mccurdy-2014', 'ryder-2004-shot-quality'], argument: 'Influential work on score effects and shot quality lives in blog posts and self-published papers. The Academy’s library could verify these only bibliographically, which is itself a statement about how the field stores its knowledge ([[reproducibility]]).' },
        { label: 'It is forecasting, with its own standards', cls: 'I', sources: ['franks-2016-meta-analytics'], argument: 'Franks and colleagues propose judging any sports metric by stability, discrimination and independence. On that view the question is not whether a metric explains the game but whether it measures the same thing over time, separates players, and adds information.' },
      ],
    },
    { type: 'task', taskId: 'hockey-knowledge.seminar-position' },
  ],
};

const laboratory: Lesson = {
  id: 'hockey-knowledge.3-lab-known-truth',
  courseId: 'hockey-knowledge',
  mode: 'laboratory',
  title: 'Laboratory: a league whose truth is known',
  minutes: 90,
  summary: 'Simulate a season in which every team’s true ability is known, and watch how slowly the standings find it. Then critique one full-text paper.',
  concepts: ['sample-size', 'regression-to-the-mean', 'measurement-vs-model', 'uncertainty', 'reproducibility'],
  blocks: [
    { type: 'prose', text: 'In a real league true ability is never observed. In the workbench it is: each simulated team has hidden talents drawn once, and the tool can show them beside the standings. Everything the tool produces is class M ([[measurement-vs-model]]): the league plays 5-on-5 only, with no penalties, no home advantage and no score effects.' },
    { type: 'lab', lab: 'lab-analytics', params: { tool: 'season' }, title: 'Standings against true talent',
      brief: 'Set 16 teams and 82 games per team; choose a seed and write it down. At 10, 20, 40 and 82 games record (a) how many of the four truly best teams are in the top four of the standings, (b) the largest gap between any team’s standings rank and its true rank, (c) the spread of points percentage between first and last. Repeat with at least three more seeds. Then halve the talent spreads and repeat once.' },
    { type: 'lab', lab: 'lab-analytics', params: { tool: 'possession' }, title: 'Which count settles first?',
      brief: 'For one seed, compare each team’s goal share and shot-attempt share with their true values after 10 and after 40 games. Record which share is closer to its truth at 10 games, and for how many teams.' },
    { type: 'task', taskId: 'hockey-knowledge.season-writeup' },
    { type: 'task', taskId: 'hockey-knowledge.season-artefact' },
    { type: 'heading', text: 'Reading assignment' },
    { type: 'prose', text: 'The zone-entry paper is in the library in full text. Critique it with the lecture’s questions: sample, selection, measurement, association or cause, [[uncertainty]].' },
    { type: 'task', taskId: 'hockey-knowledge.critique-tulsky' },
  ],
};

export const lessons: Lesson[] = [lecture, seminar, laboratory];
