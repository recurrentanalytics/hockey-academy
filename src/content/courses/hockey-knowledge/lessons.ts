import type { Lesson } from '../../schema.ts';

const C = 'hockey-knowledge';

const kinds: Lesson = {
  id: `${C}.1-kinds-of-claim`,
  courseId: C,
  mode: 'lecture',
  title: 'Nine kinds of claim',
  minutes: 45,
  summary:
    'Every statement about hockey rests on something: a rulebook, a document, a study, a habit, an argument or a set of assumptions. The nine evidence classes name that support, and each label is a promise about how the claim could be checked.',
  concepts: ['evidence-classes', 'regulation-vs-convention', 'convention-vs-evidence', 'correlation-and-causation', 'measurement-vs-model'],
  blocks: [
    { type: 'heading', text: 'One sentence, four kinds of knowledge' },
    { type: 'prose', text: 'Here is a sentence composed for illustration, not quoted from anyone: “A penalty kill is two minutes, you kill it in a box, and the numbers prove that carrying the puck in beats dumping it, so this team’s trouble is that it will not carry.” It is spoken in one breath and one tone of confidence, and it contains four kinds of claim that are checked in four different ways. The two minutes come from a rule book. The box — four defenders in a square while their team is a man short — is something coaches teach. “The numbers prove” points at a pattern somebody counted and quietly promotes it to a cause. The verdict on the team is an opinion.' },
    { type: 'prose', text: 'The Academy separates them. Every claim it prints carries one of nine [[evidence-classes|evidence classes]], and the class answers two questions: what supports this, and what would overturn it. A test in the Academy’s software rejects a lesson whose labels are not backed as the code requires — an E without a study read at least in abstract, an R without a verified rule record.' },

    { type: 'heading', text: 'Claims that rest on documents: R, F, E' },
    { type: 'claim', cls: 'R', rules: ['nhl.goalLine.fromEndBoards', 'nhl.blueLine.position'], text: 'NHL Rule 1.5 draws the goal line 3.35 m (11 ft) from each end of the rink and the blue lines 19.51 m (64 ft) out from the goal lines. The familiar 22.86 m (75 ft) from the end boards is the sum of the two; it appears as a dimension on the rulebook’s diagram, not in the rule text.' },
    { type: 'claim', cls: 'R', rules: ['nhl.penalty.minor', 'nhl.penalty.minorEndsOnGoal'], text: 'A minor penalty sends the offending player off the ice for two minutes, during which no substitute is permitted (NHL Rule 16.1); it ends early if the opponent scores while the team is short-handed (Rule 16.2).', note: 'True by definition, and only where that book governs. Nothing in the rule says that two minutes is a wise length.' },
    { type: 'prose', text: 'A Regulation is true by decree, for one league and one edition. It cannot be wrong the way a measurement can; it can only be misquoted or out of date. That is why an R claim always shows league, edition and rule number.' },
    { type: 'task', taskId: `${C}.blue-line-sum` },
    { type: 'claim', cls: 'F', rules: ['history.nhl1917'], text: 'The NHL was organised on 26 November 1917 at the Windsor Hotel in Montreal. The Canadiens, Wanderers, Ottawa and Quebec attended the founding meeting; Toronto was admitted as a fifth team, and Quebec did not play the first season.', note: 'So “how many founding teams?” has no answer until “founding” is defined: four at the meeting, four on the ice in the first season, five in the league.' },
    { type: 'claim', cls: 'F', rules: ['history.montreal1875'], text: 'On 3 March 1875 two nine-man teams played an indoor game at Montreal’s Victoria Skating Rink, organised by James Creighton. It is widely counted as the first organized ice hockey game, but the claim is contested — organized games on skates are reported earlier in England — and the defensible wording is “the first organized indoor game”.' },
    { type: 'prose', text: 'A Verified fact is documented and checked, which is not the same as beyond dispute. Both facts above turn on a definition — of founding, of organized, of hockey. “First” and “founding” claims are the weakest kind of fact for that reason.' },
    { type: 'claim', cls: 'E', sources: ['lignell-2018-high-intensity-skating'], text: 'In a match analysis of 36 NHL players in one game, total distance covered was 4,606 ± 219 m, of which 2,042 ± 97 m was high-intensity skating.', note: 'Read in abstract. Sample: 36 players, one game.' },
    { type: 'prose', text: 'Scientific evidence is a finding of a study and cannot be detached from its sample. The study did not show what “NHL players” skate per game; it showed what 36 of them did in one.' },
    { type: 'task', taskId: `${C}.first-game-wording` },
    { type: 'task', taskId: `${C}.class-rink-size` },

    { type: 'heading', text: 'Claims about what is taught: C, and the test of who can overrule' },
    { type: 'claim', cls: 'C', sources: ['usahockey-2019-defensive-team-play'], text: 'USA Hockey’s coaching article on defensive team play teaches a “One-Man Forechecking (1-2-2)”: the centre forechecks while both wings stay back to control the boards, and the article calls it a conservative system that is easy to teach. The same article calls its two-man forecheck “1-1-3”, and teaches killing a penalty four against five in a “box”.', note: 'This establishes what one federation teaches and what it calls it, nothing more. It offers no evidence that either structure is the best available.' },
    { type: 'prose', text: 'The 1-2-2 and the two-minute minor look alike in a sentence: both sound like “how hockey is played”. They differ as a [[regulation-vs-convention|regulation and a convention]] differ. An official enforces a regulation, and a team that ignores it is penalised. A convention is a habit of the craft: nothing happens to a team that forechecks differently, except what its opponent can make of it. The practical test is to ask who could overrule the statement — only the body that publishes the book, or any coach on any night. The confusion matters because conventions borrow the authority of rules: “you have to get it deep” is said in the same voice as “you have to stay onside”, and only the second is true by definition. A convention’s authority is practice, not proof ([[convention-vs-evidence]]).' },
    { type: 'claim', cls: 'C', sources: ['beaudoin-2010-pulling-goalie'], text: 'A trailing coach removes his goaltender for an extra skater late in the game. Beaudoin and Swartz describe the usual NHL practice of the 2007-08 season as about one minute remaining when down one goal and about 1:30 when down two.' },
    { type: 'task', taskId: `${C}.overrule-test` },
    { type: 'task', taskId: `${C}.class-system-definition` },

    { type: 'heading', text: 'Claims that rest on data: S' },
    { type: 'claim', cls: 'S', sources: ['tulsky-2013-zone-entries'], text: 'In hand-tracked zone entries from 330 games of the 2011-12 NHL season, 5-on-5 entries with the puck carried in were followed by more than twice as many shots per entry as dump-ins: 0.53 to 0.62 against 0.22 to 0.28 across nine data sets.', note: 'Shots here include those that missed the net. Lecture 2 works through this study.' },
    { type: 'prose', text: 'A Statistical association says two things occur together. It does not say why ([[correlation-and-causation]]). Carrying may be the better play; or players may carry when the defence has already given them room and dump the puck in when it has not. The table alone cannot tell these apart.' },
    { type: 'task', taskId: `${C}.entries-not-licensed` },
    { type: 'task', taskId: `${C}.class-odd-man` },

    { type: 'heading', text: 'Claims that rest on reasoning: K, I, H, M' },
    { type: 'claim', cls: 'K', sources: ['asness-2018-pulling-goalie'], text: 'Pulling the goaltender lowers a trailing team’s expected goal difference and still raises its expected standings points, because a team that is already losing gives up little if the opponent scores again.' },
    { type: 'claim', cls: 'I', sources: ['tulsky-2013-zone-entries'], text: 'From the zone-entry data the authors conclude that shot differential is driven almost entirely by neutral-zone play, because shots per entry showed essentially no repeatable difference between players within a season while entry measures did.' },
    { type: 'claim', cls: 'I', rules: ['history.centreRedLine', 'history.centreRedLineModernEra'], text: 'The NHL’s list of historical rule changes says that the centre red line of 1943-44 “is considered to mark the beginning of the modern era”. That the list says so is a fact of record. That the red line did divide the game’s history into a before and an after is a reading of that history.', note: 'The same entry gives the rule’s purposes — to speed up the game and reduce offside calls — but no mechanism, and “modern era” has no test attached to it.' },
    { type: 'claim', cls: 'H', sources: ['tulsky-2013-zone-entries'], text: 'If a team carried the puck in on the plays where it now dumps it in, those extra carries would yield fewer shots per entry, and more lost pucks, than its present carries do, because the plays now dumped are the well-defended ones.', note: 'Untested. The zone-entry authors raise the same concern and say their data are “still not sufficient” to say teams should carry at every opportunity. A test would record the defensive situation at the blue line for every entry, failed attempts included, and compare carries and dumps made against like situations.' },
    { type: 'claim', cls: 'M', text: 'In the Tactical Rink Lab’s space-control model, with its default assumptions (reaction 0.3 s, acceleration 4 m/s², top speed 8 m/s, stick reach 1.2 m), a skater already moving at 5 m/s towards a puck 10 m away reaches it in 1.35 s; a stationary skater at the same distance needs 2.40 s. The model gives the moving skater’s team about 91 % of that patch of ice.', note: 'Computed with the Academy’s instrument (soft share with σ = 0.45 s). True of the model: its skaters keep their velocity through the reaction time, then accelerate in a straight line; they never tire, turn or obstruct one another. Every number in the sentence is an adjustable assumption of the instrument, not a measurement of any player.' },
    { type: 'lab', lab: 'lab-tactics', title: 'A moving skater against a standing one',
      brief: 'Place one skater moving towards a loose puck and an opponent standing still at the same distance from it. Note which team the model credits with that patch of ice. Then change the reaction time, the acceleration and the top speed, and find the settings under which the result reverses — if any. Write the finding as a class M sentence that names the assumptions it depends on.' },
    { type: 'prose', text: 'A causal explanation gives a mechanism; an interpretation is a reading a competent person could dispute while accepting every number; a hypothesis is a claim awaiting its test; a model result is a consequence of assumptions, exact about the model’s world and silent about ours until the assumptions are checked ([[measurement-vs-model]]). The commonest error in hockey talk is promotion: a convention quoted as evidence, an association as a cause, a model output as a measurement.' },
    { type: 'task', taskId: `${C}.class-of-model` },
    { type: 'task', taskId: `${C}.class-extra-carries` },

    { type: 'heading', text: 'The label as a promise' },
    { type: 'claim', cls: 'I', text: 'An evidence label is best read as a promise about method, not a grade of worth. It tells the reader what would have to be done to check the claim, and therefore what kind of disagreement with it is possible.', note: 'The Academy’s own reading of its code. A sound interpretation can be more useful than a trivial regulation, and a derivation from good premises more secure than a finding from nine shooters; the letter does not rank them.' },
    { type: 'table', cls: 'I', caption: 'How a claim of each class is checked, and what can still be wrong with it once it has been.',
      head: ['Class', 'To check it', 'What can still be wrong'],
      rows: [
        ['R', 'Open the rule book of the stated league and edition at the cited number.', 'Another league or edition; the rule misread; a value that stands only on a diagram.'],
        ['F', 'Open the cited source.', 'The source errs; a word in the claim is undefined.'],
        ['E', 'Read the study: who, how many, how measured.', 'A small or unusual sample; no replication.'],
        ['C', 'Read the coaching manuals.', 'Other coaches teach otherwise; taught is not proven best.'],
        ['S', 'As for E, then ask what else differs between the groups compared.', 'The pattern is real and its cause lies elsewhere.'],
        ['K', 'Check the mechanism and the evidence for each of its steps.', 'Another mechanism produces the same pattern.'],
        ['I', 'Weigh the argument.', 'A better reading of the same facts exists.'],
        ['H', 'Carry out the test the claim names.', 'Everything: it has not been tested.'],
        ['M', 'Inspect the assumptions, change them, run it again.', 'The world does not obey the assumptions.'],
      ] },
    { type: 'prose', text: 'Return to the opening sentence. “Two minutes” is a regulation, with the qualification that a goal can end the penalty early. “You kill it in a box” is a convention: one federation teaches it, and no rule requires it. “Carrying beats dumping” is an association presented as a cause. “This team’s trouble” is an interpretation — or, stated exactly enough to test, a hypothesis. Nothing in the sentence need be false. Its fault is that it speaks of four kinds of knowledge in one voice, and the remedy is to ask of each clause how it could be checked.' },
    { type: 'task', taskId: `${C}.m-promise` },
    { type: 'task', taskId: `${C}.classify-commentary` },
  ],
};

const reading: Lesson = {
  id: `${C}.2-reading-a-study`,
  courseId: C,
  mode: 'lecture',
  title: 'Reading a hockey study',
  minutes: 60,
  summary:
    'Five questions to put to any number: population, sample, design, measurement and inference. Worked through the zone-entry study and the relative age effect, then chance and uncertainty.',
  concepts: [
    'sample-and-population', 'operational-definition', 'video-coding', 'inter-observer-reliability', 'correlation-and-causation',
    'selection-bias', 'relative-age-effect', 'sample-size', 'regression-to-the-mean', 'uncertainty', 'base-rate',
  ],
  blocks: [
    { type: 'prose', text: 'A study reports a number. Before the number can be used, five things must be known about it: whom it is meant to describe (the population), who or what was actually observed (the sample), how the comparison was arranged (the design), how the thing counted was defined and recorded (the measurement), and what the authors, and the reader, are entitled to infer ([[sample-and-population]]).' },

    { type: 'heading', text: 'Who was measured?' },
    { type: 'table', cls: 'E', sources: ['lignell-2018-high-intensity-skating', 'brocherie-2018-locomotor-activities-periods', 'villasenor-2006-recoil-stick-slap-shot', 'soberlak-2003-developmental-activities'],
      caption: 'Four verified hockey studies and their samples.',
      head: ['Study', 'Sample', 'What was recorded'],
      rows: [
        ['Lignell et al. 2018', '36 NHL players, one game', 'Skating distance by intensity'],
        ['Brocherie et al. 2018', '10 players of one national team, one World Championship game', 'Shifts averaging 85.72 ± 4.89 s including stoppages'],
        ['Villaseñor et al. 2006', '9 adult men (4 elite, 5 recreational), stationary shots', 'Slap-shot puck speed 120 ± 18 and 80.3 ± 11.6 km/h'],
        ['Soberlak & Côté 2003', 'Four 20-year-old elite players, interviewed in retrospect', 'Their sporting activities during development'],
      ] },
    { type: 'prose', text: 'None of these is a bad study; each is narrow. One game is one opponent, one score and one coach’s bench; a stationary shot is not a shot in a game. A finding is licensed for its sample and extends to a population only by argument. The first habit of reading is to refuse to let “the players measured” silently become “players”.' },

    { type: 'heading', text: 'Case one: the zone-entry study' },
    { type: 'claim', cls: 'E', sources: ['tulsky-2013-zone-entries'], text: 'For 330 games of the 2011-12 NHL season, observers recorded by hand every entry into the attacking zone — the time on the clock, the player who sent the puck in, and the method: carried in with possession, dumped in and chased, or “miscellaneous other entries” — and merged the record with the league’s play-by-play.', note: 'Read in full. The sample is uneven: a full season for Philadelphia and Minnesota, half a season for Washington and Buffalo, and about seven to ten games for most other teams. A conference paper, one season.' },
    { type: 'prose', text: 'The population the paper speaks of is NHL hockey. The sample is one season, seen mostly through four teams. Whether what held for those teams in that season holds for the league, or for another era or level of play, is not something the sample can say. It is an assumption the reader adds.' },
    { type: 'task', taskId: `${C}.sample-or-population` },

    { type: 'heading', text: 'How an event becomes a number' },
    { type: 'prose', text: 'No league supplied these data. Somebody watched each game and decided, entry by entry, what had happened. That is [[video-coding]], and it stands or falls with its [[operational-definition|operational definitions]]: rules precise enough that two people watching the same play would write down the same thing. “Carried in” and “dumped in” sound obvious until a puck is chipped past a defender and collected two strides later. The paper’s “shots” are likewise a defined quantity: they include shots that missed the net.' },
    { type: 'claim', cls: 'E', sources: ['brocherie-2018-locomotor-activities-periods', 'montgomery-2004-task-analysis'], text: 'The same word can name two quantities. In a video analysis of ten players of one national team in one World Championship game, a [[shift]] lasted 85.72 ± 4.89 s on average, of which 44.01 ± 5.71 s was effective playing time and 41.71 ± 4.07 s stoppage. The abstract of a task analysis of NHL players (ten teams, observed in nine home games against the Montreal Canadiens) gives average shift times of 44.7 s for centres, 43.1 s for wingers and 47.6 s for defencemen, and does not say whether stoppages are included.', note: 'The first read in full, the second in abstract. A reader who compares the two without asking whether stoppages were counted could be wrong by a factor of nearly two.' },
    { type: 'task', taskId: `${C}.shift-definitions` },
    { type: 'prose', text: 'A good definition can still be applied carelessly, so a second check is needed: [[inter-observer-reliability]], the extent to which independent observers of the same games agree.' },
    { type: 'claim', cls: 'E', sources: ['tulsky-2013-zone-entries'], text: 'Where more than one observer tracked the same game, they agreed on a given entry more than 85 % of the time, and nearly two-thirds of their disagreements were entries that one observer recorded and the other omitted.', note: 'Based on “several games” and three pairs of observers; a single observer recorded most of each team’s games. Omissions shrink the count of entries while the shots, taken from the play-by-play, stay the same, so an observer who omits entries inflates that team’s shots per entry.' },
    { type: 'task', taskId: `${C}.omissions` },
    { type: 'lab', lab: 'lab-video', title: 'Code the same period twice',
      brief: 'With footage of your own, code the zone entries of one period twice, a day apart, writing down your definition of a carried and a dumped entry first. Compare the two passes entry by entry: what share agree, and are the disagreements omissions or differences of type? Then rewrite the definition so that it settles the play you found hardest, count again, and report how far your carry-in share moved.' },

    { type: 'heading', text: 'What was found, and what it does not show' },
    { type: 'claim', cls: 'S', sources: ['tulsky-2013-zone-entries'], text: 'At five-on-five, carried entries were followed by 0.53 to 0.62 shots and 0.027 to 0.039 goals per entry; dumped entries by 0.22 to 0.28 shots and 0.010 to 0.018 goals. The ranges span nine data sets, each of at least 3,000 entries.', note: 'A large association — more than twice the shots in every data set. It compares the average carry with the average dump, each in the situations in which players chose it.' },
    { type: 'prose', text: 'The last clause is the whole difficulty ([[correlation-and-causation]]). Nobody assigned entries to be carried or dumped. Players carry when there is room and dump when the blue line is defended, so the two groups differ in the type of entry and also in the situation that produced it. The study contains its own demonstration that the situation matters.' },
    { type: 'claim', cls: 'S', sources: ['tulsky-2013-zone-entries'], text: 'Odd-man rushes — entries on which the attackers outnumber the defenders — were less than 3 % of five-on-five entries and were followed by 0.78 shots, against 0.57 for a standard carry-in.', note: 'Odd-man rushes were flagged by the observers, a further judgement. Shots per entry depend on the situation at the blue line even among carried entries.' },
    { type: 'prose', text: 'For Washington’s games the observers also recorded failed attempts, which permits a small calculation. Counting the opponent’s next entry, the paper’s Table 3 gives a net value of +0.50 shots for a successful carry, −0.08 for a failed carry and +0.12 for a dump-and-chase. A carry attempt that succeeds with probability p is worth as much as a dump-and-chase when' },
    { type: 'formula', cls: 'M', sources: ['tulsky-2013-zone-entries'], text: 'p · 0.50 + (1 − p) · (−0.08) = 0.12   ⇒   p = 0.20 / 0.58 ≈ 0.34', where: 'p the probability that an attempted carry succeeds; values are net shots per entry decision, from the Washington games only.' },
    { type: 'claim', cls: 'M', sources: ['tulsky-2013-zone-entries'], text: 'On these values a carry attempt is worth more than a dump-and-chase whenever it succeeds more than about 34 % of the time; the paper states the same figure, “given equal shooting percentages”.', note: 'A derivation, not an observation. It assumes that an extra, marginal attempt which fails costs no more than the failures actually observed, and it rests on one team’s games. In those games only 14 % of carry-in attempts were turned over — but those were the attempts players chose to make.' },
    { type: 'task', taskId: `${C}.break-even` },
    { type: 'prose', text: 'The authors say plainly that this “is still not sufficient data to say conclusively that teams should be trying harder to carry the puck in at every opportunity”. Their firmer conclusion is a different one: of the measures they built, only those of neutral-zone play repeated from one half of the games to the other; offensive-zone scores “appear to be essentially completely random”. Take from the study what it measured — a strong association, carefully counted — and decline what it did not.' },
    { type: 'task', taskId: `${C}.class-carry-cause` },

    { type: 'heading', text: 'Case two: a pattern that keeps appearing' },
    { type: 'prose', text: 'The [[relative-age-effect]] is the over-representation, among players selected for elite hockey, of those born early in the selection year. Nobody can assign birth dates, so everything known about it comes from counting who was selected.' },
    { type: 'claim', cls: 'S', sources: ['deaner-2013-born-at-the-wrong-time', 'lemoyne-2023-rae-reversal'], text: 'Of 2,736 Canadian-born non-goaltenders drafted into the NHL from 1980 to 2006, 36 % were born in the first quarter of the year and 14.5 % in the fourth. On 2021-22 rosters the first and fourth quarters accounted for 33 % and 16 % of 7,399 players in fifteen junior and minor professional leagues in seven countries, and for 31 % and 20 % of 812 NHL players.', note: 'Both read in full. The draft study excludes goaltenders and players born outside Canada; the roster study is a cross-section of one season. The figures show who was selected, not why.' },
    { type: 'claim', cls: 'S', sources: ['barnsley-2024-forty-years'], text: 'The pattern was reported for hockey in the mid-1980s. Its first author’s retrospective of 2024 recounts that of 1,048 players on the 1983 rosters of the Western and Ontario major junior leagues, 41.5 % were born from January to March and 9.7 % from October to December.', note: 'A number at second hand, though from the original author; the 1985 paper is confirmed only bibliographically, so no number is taken from it directly. The retrospective calls a comparison with 2023 data “an informal analysis” and gives no sample for it.' },
    { type: 'prose', text: 'Three samples, four decades, several countries and levels of play: this is as strong as observational evidence in the Library gets. What it licenses is a description: early-born players are over-represented among those selected. Repetition strengthens the pattern, not any particular account of it — and the draft study shows how much care the next step needs.' },
    { type: 'claim', cls: 'S', sources: ['deaner-2013-born-at-the-wrong-time'], text: 'Among those draftees the later-born did better: 13 % of first-quarter births reached 400 NHL games, against 18 %, 21 % and 25 % for the second, third and fourth quarters, and players born in the third and fourth quarters were drafted more than 40 slots later than their productivity warranted.', note: 'Productivity is career totals through 2011-12. Roughly 45 % of the draftees never played an NHL game — the [[base-rate]] against which any single pick must be judged.' },
    { type: 'prose', text: 'It would be a mistake to conclude that a late birthday makes a better player. The sample contains only the drafted. If selectors favour the relatively older boy, a relatively younger one must be better to be chosen at all, and the younger draftees will then out-perform as a group although their birth dates did nothing for them. This is [[selection-bias]]: the route into the sample is tied to the very thing being compared.' },
    { type: 'claim', cls: 'I', sources: ['deaner-2013-born-at-the-wrong-time'], text: 'The authors read this as selection bias against relatively younger players, one that did not decrease over the period.' },
    { type: 'claim', cls: 'H', text: 'The relative age effect arises because youth hockey groups children by year of birth: the oldest in each group are on average bigger and more mature, are selected for stronger teams, and then receive more coaching and more ice time.', note: 'The customary explanation, stated as a hypothesis because nothing in the Library tests the mechanism. It could be tested by comparing systems with different cut-off dates or narrower age bands, or by following one cohort from its first selection onward.' },
    { type: 'task', taskId: `${C}.deaner-quarters` },
    { type: 'task', taskId: `${C}.late-born-draftees` },
    { type: 'prose', text: 'The two cases withhold a causal conclusion for different reasons. In the first, the thing compared — the type of entry — was chosen by the players in answer to the situation. In the second, the thing compared was not chosen, but the sample was: only the selected appear in it.' },

    { type: 'heading', text: 'Chance, and the pull of the average' },
    { type: 'claim', cls: 'M', text: 'Constructed example. A team wins each game with probability one half, independently, with no ties. Over n games its number of wins has standard deviation √n ÷ 2: about 1.6 wins after 10 games, 2.2 after 20, 3.2 after 40 and 4.5 after 82. As a share of games that is 15.8, 11.2, 7.9 and 5.5 percentage points. Such a team wins at least 7 of its first 10 with probability 176/1024, about 17 %, so in a league of 16 identical teams two or three are expected to start 7–3 or better with no difference in ability at all.' },
    { type: 'prose', text: 'Noise falls with the square root of the [[sample-size]]: half the noise costs four times the games. Now write any record as talent plus luck. The most extreme records are, on average, those where luck pointed the same way as talent. Talent persists and luck does not, so the next stretch is expected to be less extreme. This is [[regression-to-the-mean]]. Nothing “evens out” — the earlier wins stay in the table — but fresh luck averages zero.' },
    { type: 'task', taskId: `${C}.coin-team-sd` },
    { type: 'claim', cls: 'E', sources: ['topic-injury-tuominen-2015-mens-international'], text: 'Over seven years of men’s IIHF World Championship tournaments and Olympic Winter Games, arenas with flexible boards and glass had a 29 % lower injury risk: incidence rate ratio 0.71, 95 % confidence interval 0.56 to 0.91.' },
    { type: 'prose', text: 'The honest part of that sentence is the interval ([[uncertainty]]). The data are compatible with a reduction as large as 44 % or as small as 9 %, and not with none. A number quoted without its sample or its interval is not a more modest claim; it is an unfinished one.' },
  ],
};

const limits: Lesson = {
  id: `${C}.3-limits-of-the-record`,
  courseId: C,
  mode: 'lecture',
  title: 'What the Academy has read, and what it has not',
  minutes: 45,
  summary:
    'The Research Library as an object of study: grades of reading, two rule books and their diagrams, a piece of analytics folklore checked at its source, and what a model can and cannot show.',
  concepts: ['source-criticism', 'rulebook-edition', 'international-ice', 'shot-share', 'goal-share', 'measurement-vs-model', 'reproducibility'],
  blocks: [
    { type: 'prose', text: 'The first two lectures asked how far a claim about hockey can be trusted. This one turns the question on the Academy. Everything it teaches rests on the Research Library: one record for every source, saying whether it was found, how much of it was read, what exactly was seen there, and where. The record is the reason the labels mean anything, and its gaps are part of what a student should know ([[source-criticism]]).' },

    { type: 'heading', text: 'Grades of reading' },
    { type: 'prose', text: 'A source that was found has been read to one of three depths. A work read in full may support a finding together with its sample and its caveats. A work read in abstract may support only what the abstract states. A work confirmed bibliographically exists as cited; it may be named, and nothing more. A work that could not be found is recorded so that nobody looks twice, and is never cited. Where a check showed the citation to be wrong in some detail, the record is marked corrected and says what was changed.' },
    { type: 'claim', cls: 'E', sources: ['panchuk-2006-gaze-behaviors-goaltenders'], text: 'What an abstract permits is narrow. In a study of elite goaltenders facing wrist shots on ice from 5 m and 10 m, the final steady gaze before the save attempt — the [[quiet-eye]] — lasted 952.3 ms on saves and 826.1 ms on goals.', note: 'The article was read in abstract, and the abstract gives no sample size. The number of goaltenders — eight — comes from the first author’s thesis of the same study, which is a different document; a reader who quotes “eight” should say where it comes from.' },
    { type: 'prose', text: 'The lower grades matter as much. The first paper on relative age in hockey (1985) is known only through reference lists and its author’s later account, so the Academy prints no number from it. Lloyd Percival’s The Hockey Handbook of 1951 is in the Library as a book that exists; no statement about its contents or influence was verified, so none is taught — and even its page count differs between catalogues (320 in the Library of Congress record, 322 in Open Library). Johnston and Walter’s Hockey Plays and Strategies is known from its publisher’s page: a description and a table of contents whose chapter titles — Forechecking, Neutral Zone Forechecking — name no particular system. Nothing may be attributed to its chapters.' },
    { type: 'claim', cls: 'F', sources: ['tulsky-2013-zone-entries'], text: 'Reading in full does not remove every doubt about a document. The zone-entry paper was read as a six-page PDF hosted on an analytics website; the conference has no page for it. Its attribution to the 2013 MIT Sloan Sports Analytics Conference stands in a header graphic on the first page and a “2013 Research Paper Competition” footer, not in the paper’s text.', note: 'A statement about the record, from the record’s own access notes. The paper’s content is not in doubt; its venue rests on the document’s own furniture.' },
    { type: 'task', taskId: `${C}.access-level` },

    { type: 'heading', text: 'Two rule books, and what a diagram is' },
    { type: 'prose', text: 'The Academy reads both codes at source: the NHL Official Rules 2026-27 and the IIHF Official Rule Book 2026/27 ([[rulebook-edition]], [[international-ice]]). The IIHF’s own servers did not serve the file when it was fetched; the copy read is the IIHF’s official PDF as hosted by the Latvian federation, and every IIHF record says so. Reading at source also shows where in a rule book a value actually stands.' },
    { type: 'claim', cls: 'R', rules: ['nhl.offside.definition'], text: 'NHL Rule 83.1 makes the position of a player’s skates, not of his stick, the deciding factor for offside: a player is off-side when both skates are completely over the leading edge of the blue line before the puck completely crosses it.' },
    { type: 'claim', cls: 'R', rules: ['nhl.neutralZone.length'], text: 'The NHL neutral zone is 50 ft (15.24 m) long — a value printed only on the official rink diagram; the rule text gives the pieces from which it follows (200 − 2 × 11 − 2 × 64 = 50 ft).' },
    { type: 'claim', cls: 'R', rules: ['iihf.blueLine.width', 'iihf.blueLine.position'], text: 'The IIHF text divides the ice into three zones by blue lines 30 cm wide and gives no distance for them. Only the Appendix VI diagram does: 2250 cm from the end of the rink, with 1500 cm between the blue lines.', note: 'The diagram does not say which edge of the 30 cm line its dimension is taken to. A value that stands only on a diagram is still a regulation, but a reader who cites it should say “diagram”, and a question that turns on centimetres may not be answerable from it.' },
    { type: 'task', taskId: `${C}.iihf-diagram` },

    { type: 'heading', text: 'Folklore, checked at its source' },
    { type: 'prose', text: 'Students of the game are commonly told that a team’s [[shot-share|shot-attempt share]] predicts its future results better than its [[goal-share]] does, especially early in a season. The Library traces the claim to a pseudonymous blog post of 2011 and holds it in full text, together with a journal article whose title asserts the opposite. Read at source, the two say less than the folklore and do not contradict each other.' },
    { type: 'claim', cls: 'S', sources: ['topic-predictive-validity-jlikens-2011'], text: 'For three NHL seasons (2007-08 to 2009-10), the post drew x games at random for each team, a thousand times, and correlated three measures over those games with winning percentage in the remaining games. Score-tied shot-attempt share (“Corsi Tied”) was the best predictor at every sample size on the three-season average, with a large edge from 20 games (0.471, against 0.354 for goal ratio and 0.343 for winning percentage) that shrank to almost nothing from 70 games (0.287, 0.269, 0.267).', note: 'Blog post, not peer-reviewed; three seasons; no confidence intervals; tables read as images. The author’s own conclusion is that by the end of the season all three predict about equally well, and in one season (2009-10) the ordering reversed at 60 and 70 games.' },
    { type: 'claim', cls: 'S', sources: ['topic-predictive-validity-found-2016'], text: 'A journal article fitted models of team winning percentage on ten full NHL seasons (2005-06 to 2014-15) and tested them on 2015-16: the goal-based prediction correlated with actual winning percentage (F(1,28) = 12.29, P < 0.005), the shot-based one did not reach significance (P = 0.077).', note: 'Read in full. Whole-season totals and raw shot differential, not small samples or score-tied attempts, so it answers a different question from the blog post; the out-of-sample test is one season of 30 teams.' },
    { type: 'claim', cls: 'E', sources: ['topic-predictive-validity-weissbock-2014'], text: 'A university thesis on forecasting single NHL games found traditional statistics the most valuable for that task (59.8 % accuracy), although the “performance metrics” of internet analysts had a much higher correlation with success over the long term; it estimates a ceiling of about 62 % for single-game prediction.', note: 'Read in abstract; the seasons and sample are not stated there. It concerns predicting single games, not the correlation of shot share with later results.' },
    { type: 'claim', cls: 'H', text: 'Over the first twenty games of an NHL season, a team’s shot-attempt share predicts its results in the remaining games better than its goal share over the same twenty games does.', note: 'Still a hypothesis as stated. The blog post tested random, not consecutive, sets of games, and score-tied rather than all shot attempts, in three seasons of the late 2000s. The twenty-game mark is the Academy’s choice, made so that the test is definite. The test: correlate each measure over the first twenty games with results in the rest, across many seasons, with intervals.' },
    { type: 'task', taskId: `${C}.class-corsi-tied` },
    { type: 'prose', text: 'The same care applies to the names of team systems. The coaching sources in the Library describe a 1-2-2 forecheck (USA Hockey) and set out a “1-2-2 Press” (Hockey Canada’s under-17 package). Hockey Canada’s Coach 1 material names “a 2-1-2 aggressive forechecking system” as an example in its definitions of strategy and of a team play system; the definitions page was read, the rest of that document was not, and “2-1-2” does not occur in the under-17 package. Where the Academy draws how a 2-1-2 is played, the drawing is its own schematic, not a convention attributed to a manual.' },

    { type: 'heading', text: 'What a model can and cannot show' },
    { type: 'claim', cls: 'E', sources: ['macdonald-2012-ridge-plus-minus'], text: 'One measured fact motivates the model. Macdonald builds player ratings on shots as well as goals because “there are roughly ten times as many shots as goals, so there is much more data when using these statistics”.', note: 'From the abstract; the seasons behind the ratio are not stated there.' },
    { type: 'claim', cls: 'M', text: 'Suppose that teams differ only in how many shots they take and allow, and that every shot by any team has the same chance of scoring. Then a team’s goal share over any run of games is its shot share with further chance added — the same talent seen through about a tenth as many events — and it is the less reliable guide to that talent, most of all over short runs.', note: 'True of the model by its construction. The assumption that every shot is equally dangerous is where the conclusion comes from: give the simulated teams different finishing or goaltending talent and it weakens. The model shows how the folklore could be true. It cannot show that the NHL is a league of that kind.' },
    { type: 'lab', lab: 'lab-analytics', params: { tool: 'possession' }, title: 'Shot share and goal share against known truth',
      brief: 'Simulate a league, then compare each team’s goal share and shot-attempt share with its true values after 10, 40 and 82 games. Record which share is closer to its truth and for how many teams. Then change the league so that teams differ in finishing as well as in volume and see whether the ordering survives. Write the result as a class M sentence that names the assumption it depends on, and the measurement in a real league that would test it.' },
    { type: 'prose', text: 'A simulation can demonstrate a mechanism: if the world is like this, then that follows, and the “if” may be varied at will. It can never be surprised. It returns only the consequences of what was put into it, and so cannot say which assumptions describe a real league; only measurement can, read with the care of Lecture 2 ([[measurement-vs-model]]). Whatever a laboratory yields is labelled M, wherever it appears.' },
    { type: 'task', taskId: `${C}.class-simulated-league` },
    { type: 'task', taskId: `${C}.simulator-cannot` },

    { type: 'heading', text: 'How to challenge the Academy' },
    { type: 'prose', text: 'Any claim in any lesson can be taken apart in a few steps. Find its label. For R, F, E, S and C, follow the citation to the Library and read the record: status, grade of reading, the measured values with their quotes, and the notes, which hold the caveats. The lesson’s wording and numbers should agree with the record; a lesson that says more than its record is wrong. Then open the source itself at the address the record gives. For M, open the laboratory and change the assumptions. For K and I, make the better argument. For H, propose the test, or carry it out, and file the finding ([[reproducibility]]).' },
    { type: 'claim', cls: 'I', text: 'The Academy’s claim on a student’s trust is not that it is right but that it can be checked, and that it says where it could not check. A record that shows its own gaps is more useful than one that appears complete.', note: 'The record has limits a challenger should know. Several sources were read from copies on third-party websites, and some through summaries of a page rather than the page itself, which the records flag. Nobody has yet verified the verifier.' },
    { type: 'task', taskId: `${C}.challenge-e-claim` },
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
        { label: 'Much of it is unreviewed', cls: 'I', sources: ['topic-score-effects-mccurdy-2014', 'ryder-2004-shot-quality'], argument: 'Influential work on score effects and shot quality lives in blog posts and self-published papers: a Hockey Graphs post of 2014 and a paper self-published on an analytics website in 2004. The Library holds both in full text, but neither was refereed, and the pages can change or vanish — which is itself a statement about how the field stores its knowledge ([[reproducibility]]).' },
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

export const lessons: Lesson[] = [kinds, reading, limits, seminar, laboratory];
