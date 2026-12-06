import type { Lesson } from '../../schema.ts';

const lecture: Lesson = {
  id: 'first-statistics.1-counting-and-its-limits',
  courseId: 'first-statistics',
  mode: 'lecture',
  title: 'Counting, and what the counts can bear',
  minutes: 70,
  summary:
    'From the scorer’s events to shot attempts, Corsi and Fenwick, shares and rates; then the limits: plus-minus, percentages that regress, score effects as a hypothesis, what “expected goals” has meant, zone entries, and the pulled goaltender as a decision problem.',
  concepts: [
    'goals-and-assists', 'shot-on-goal', 'shot-attempt', 'corsi', 'fenwick', 'shooting-percentage', 'save-percentage', 'pdo',
    'plus-minus', 'rate-statistics', 'time-on-ice', 'expected-goals', 'score-effects', 'zone-entry-data',
  ],
  blocks: [
    { type: 'heading', text: 'What a scorer writes down' },
    { type: 'prose', text: 'A statistic begins as an official’s decision that an event of a defined kind occurred. Before any arithmetic, ask what is counted, by whom, and under which definition.' },
    { type: 'claim', cls: 'R', rules: ['nhl.goal.definition', 'iihf.goal.definition'], text: 'A goal is scored when the puck is put between the posts, below the crossbar and entirely across the goal line by an attacker’s stick; the NHL and IIHF books word this alike.' },
    { type: 'claim', cls: 'C', text: 'By scorers’ convention a player’s points are his goals plus his assists, an assist being credited to a teammate who helped set the goal up ([[goals-and-assists]]). The Academy has not yet verified the rule text on awarding assists and prints no detail of it. Note what this means: a point total adds judged events to counted ones.' },

    { type: 'heading', text: 'The four fates of a shot attempt' },
    { type: 'prose', text: 'Every [[shot-attempt]] ends in one of four ways: blocked by a skater, missed (unblocked but off the net), saved, or a goal. A [[shot-on-goal]] is a save or a goal. Two wider counts carry the names [[corsi|Corsi]] and [[fenwick|Fenwick]].' },
    { type: 'table', cls: 'F', sources: ['macdonald-2012-ridge-plus-minus'],
      caption: 'Three nested counts. Fenwick = shots plus missed shots; Corsi = shots, missed shots and blocked shots.',
      head: ['Outcome of the attempt', 'Shot on goal', 'Fenwick', 'Corsi'],
      rows: [['Goal', 'yes', 'yes', 'yes'], ['Saved', 'yes', 'yes', 'yes'], ['Missed', 'no', 'yes', 'yes'], ['Blocked', 'no', 'no', 'yes']] },
    { type: 'claim', cls: 'I', sources: ['topic-corsi-origin-mckenzie-2014', 'topic-corsi-origin-espn-2015', 'topic-fenwick-origin-yahoo-2015'], text: 'The two names honour hockey people; they do not describe the count. Press accounts attribute the terms to a community of hockey bloggers. The Academy holds those accounts as bibliographic records only and has not read them in full, so treat the story as commonly reported, not verified. The definitions do not depend on it.' },
    { type: 'claim', cls: 'K', sources: ['macdonald-2012-ridge-plus-minus'], text: 'Attempts are counted because goals are scarce: there are roughly ten times as many shots as goals, so a statistic built on shots has far more data behind it than one built on goals.' },
    { type: 'task', taskId: 'first-statistics.blocked-shot' },
    { type: 'table', cls: 'M',
      caption: 'Constructed example: fourteen attempts in a stretch between two fictional clubs.',
      head: ['Team', 'Goals', 'Saved', 'Missed', 'Blocked', 'Shots on goal', 'Fenwick', 'Corsi'],
      rows: [['Alder', '1', '3', '2', '2', '4', '6', '8'], ['Birch', '1', '2', '1', '2', '3', '4', '6']] },
    { type: 'prose', text: 'Alder’s Corsi share is 8 ÷ 14 = 57.1%, its Fenwick share 6 ÷ 10 = 60%, its goal share 1 ÷ 2 = 50%. A blocked attempt counts for the shooter: Alder’s two blocked shots were blocked by Birch skaters and belong to Alder’s Corsi.' },
    { type: 'task', taskId: 'first-statistics.event-count' },

    { type: 'heading', text: 'Shares, percentages, rates' },
    { type: 'prose', text: 'A count needs a denominator. A share is for ÷ (for + against). A percentage divides by a parent count: [[shooting-percentage]] is goals ÷ shots on goal. A rate divides by time, conventionally per 60 minutes ([[rate-statistics]]), because [[time-on-ice]] is very unequal.' },
    { type: 'claim', cls: 'E', sources: ['lignell-2018-high-intensity-skating'], text: 'In one NHL game analysed player by player, defencemen were on the ice 47% longer than forwards.', note: 'Read in abstract. Sample: 36 players, one game.' },
    { type: 'claim', cls: 'M', text: 'Constructed example. Skater A has 12 points in 800 minutes, skater B 10 points in 500. A leads in points; per 60 minutes A has 12 ÷ 800 × 60 = 0.90 and B has 10 ÷ 500 × 60 = 1.20.' },
    { type: 'prose', text: 'A rate removes the ice-time advantage and adds a small-sample hazard: three points in one hour of ice time is “3.0 per 60”. Quote the minutes with every rate, and compute rates separately by [[strength-state|manpower situation]].' },
    { type: 'task', taskId: 'first-statistics.per60' },

    { type: 'heading', text: 'Plus-minus and what it confounds' },
    { type: 'claim', cls: 'C', text: '[[plus-minus|Plus-minus]] gives a skater +1 when his team scores while he is on the ice and −1 when the opponent does, with some manpower situations excluded; the Academy has not verified the official wording.' },
    { type: 'claim', cls: 'I', sources: ['gramacy-2013-regularized-logistic'], text: 'Gramacy, Jensen and Taddy argue that plus-minus measures only the marginal effect of a player, ignores sample size and is very noisy.' },
    { type: 'claim', cls: 'E', sources: ['macdonald-2012-ridge-plus-minus'], text: 'Regression-adjusted versions try to separate the player from his company. Ordinary least squares estimates have large error bounds, because teammates who often play together are hard to tell apart and hockey has little scoring; ridge regression, and outcomes based on shots, Fenwick or Corsi, give smaller ones.', note: 'Read in abstract.' },
    { type: 'prose', text: 'The raw number belongs to everyone on the ice at once — linemates, opponents, both goaltenders, the zone where the shift began — and it is built on the scarcest event in the game.' },

    { type: 'heading', text: 'Two percentages and their sum' },
    { type: 'claim', cls: 'M', text: '[[save-percentage|Save percentage]] is saves ÷ shots on goal against. Every shot on goal is either a goal or a save, so for a league as a whole shooting percentage plus save percentage is exactly 100%. [[pdo|PDO]] is a team’s own two percentages added; its league average is 100 by construction.' },
    { type: 'claim', cls: 'M', text: 'Constructed example. A team takes 250 shots on goal, each with a 9% chance of scoring. It expects 22.5 goals with a standard deviation of √(250 × 0.09 × 0.91) ≈ 4.5, which is 1.8 percentage points of shooting percentage. Its goaltender, facing 250 shots at a 91% chance of a save, has the same 1.8 points of noise. Two independent noises of 1.8 add to about 2.6. A PDO of 102.6 or 97.4 over that stretch is one standard deviation from 100 for a team of exactly average finishing and goaltending. Over 2,050 shots the same arithmetic gives about 0.9.' },
    { type: 'prose', text: 'This is the argument for [[regression-to-the-mean]], and it is an argument from sample size, not a denial of talent. Whatever the real differences between teams, over a short stretch chance alone moves PDO by this much; the chance part does not repeat. How large the real differences are is an empirical question, and the laboratory lets you set them.' },
    { type: 'claim', cls: 'I', sources: ['schuckers-2011-digr'], text: 'Nor is save percentage the goaltender’s alone: Schuckers starts from the observation that it depends on the defence in front of him and the difficulty of the shots he faces, and rates goaltenders on a common league-average distribution of shot locations.' },
    { type: 'task', taskId: 'first-statistics.league-pdo' },

    { type: 'heading', text: 'Score effects: a hypothesis' },
    { type: 'claim', cls: 'H', sources: ['topic-score-effects-mccurdy-2014', 'topic-score-effects-mccurdy-2020'], text: 'Analysts widely hold that the score changes shot rates — a leading team shooting less, a trailing team more — so that raw Corsi flatters teams that trail often ([[score-effects]]). The analyses usually cited are blog posts and slides that the Academy could verify only bibliographically, and its verifier found no peer-reviewed article quantifying the effect. It is taught here without numbers. A test: tabulate attempt rates by score state and minute over many seasons, then check whether adjusting improves prediction of games not used in the fit.' },
    { type: 'claim', cls: 'E', sources: ['beaudoin-2010-pulling-goalie'], text: 'What is verified is the extreme case. In the 2007-08 NHL season, teams playing 6-on-5 with the goaltender removed scored a goal every 8.5 minutes, against one every 28.6 (road) and 26.2 (home) minutes at 5-on-5.', note: 'Sample: 652.4 minutes with a goaltender pulled; 54,841.0 minutes at 5-on-5.' },

    { type: 'heading', text: 'Expected goals: one name, two constructions' },
    { type: 'claim', cls: 'M', sources: ['macdonald-2012-expected-goals'], text: 'Macdonald’s 2012 paper is a team-level model ([[expected-goals]]). It predicts a team’s 5-on-5 goal-scoring rate in one half of a season (even-numbered games) from its statistics in the other half (odd-numbered games). After variable selection the predictors kept were goals, shots, hits, hits against and face-offs, fitted by ordinary least squares and by ridge regression on 2007-08 to 2009-10 and tested on 2010-11. The ridge prediction is what the paper calls expected goals.' },
    { type: 'table', cls: 'E', sources: ['macdonald-2012-expected-goals'],
      caption: 'Mean squared error of predicted against actual goals, 2010-11 validation season (lower is better; values read from the bar labels of the paper’s Figure 2).',
      head: ['Predictor', 'MSE'],
      rows: [['Goals', '0.081'], ['Shots', '0.084'], ['Fenwick', '0.077'], ['Corsi', '0.078'], ['Corsi with hits', '0.074'], ['OLS model', '0.059'], ['Ridge model', '0.053']] },
    { type: 'claim', cls: 'I', sources: ['ryder-2004-shot-quality', 'krzywicki-2005-shot-quality-model', 'topic-xg-evolving-hockey-2018', 'topic-xg-moneypuck-about'], text: 'The other construction attaches a goal probability to each shot from its location and circumstances and sums over shots. The library lists several such models as bibliographic records only, so the Academy describes the idea and reports none of their results. Macdonald’s paper did not do this, and should not be cited for it.' },
    { type: 'prose', text: 'A shot-level model is judged first by calibration: among shots it rates at 10%, do about 10% score? A calibration plot groups shots by predicted probability and plots the observed goal frequency against it; a calibrated model lies on the diagonal. Calibration is not usefulness: a model that gives every shot the league average is perfectly calibrated and tells you nothing.' },
    { type: 'task', taskId: 'first-statistics.macdonald-what' },

    { type: 'heading', text: 'Zone entries' },
    { type: 'table', cls: 'S', sources: ['tulsky-2013-zone-entries'],
      caption: 'Tulsky et al. 2013, Table 1: 5-on-5 zone entries, 2011-12 NHL season. Shots include those that miss the net; each table entry rests on at least 3,000 entries.',
      head: ['Data set', 'Shots/entry carried', 'Shots/entry dumped', 'Goals/entry carried', 'Goals/entry dumped'],
      rows: [
        ['PHI for', '0.55', '0.24', '0.039', '0.017'], ['PHI against', '0.58', '0.25', '0.037', '0.012'],
        ['MIN for', '0.58', '0.26', '0.031', '0.010'], ['MIN against', '0.60', '0.28', '0.027', '0.015'],
        ['WSH for', '0.56', '0.25', '0.035', '0.014'], ['WSH against', '0.54', '0.22', '0.037', '0.013'],
        ['BUF for', '0.53', '0.24', '0.032', '0.018'], ['BUF against', '0.59', '0.26', '0.038', '0.010'],
        ['Rest of league', '0.62', '0.28', '0.035', '0.015'],
      ] },
    { type: 'claim', cls: 'E', sources: ['tulsky-2013-zone-entries'], text: 'The [[zone-entry-data]] come from 330 hand-tracked games: a full season for two teams, half a season for two more, and about 7 to 10 games for most others. Observers who tracked the same game agreed on a given entry more than 85% of the time.' },
    { type: 'claim', cls: 'M', text: 'The Academy’s arithmetic on the printed table: the carried-to-dumped ratio of shots per entry lies between 2.1 and 2.5 in all nine rows; the ratio of goals per entry runs from about 1.8 to 3.8. The shot ratio is steady and the goal ratio is not, as scarcity predicts: 3,000 entries at 0.015 goals per entry is about 45 goals.' },
    { type: 'prose', text: 'The table licenses an association in one season. It does not show that a team choosing to carry against a set defence would shoot more: a dump-in is often what a player does when the carry is not on ([[controlled-entry]], [[dump-and-chase]]).' },
    { type: 'task', taskId: 'first-statistics.entry-figure' },

    { type: 'heading', text: 'The pulled goaltender as a decision problem' },
    { type: 'claim', cls: 'R', rules: ['nhl.goalkeeper.pulled', 'iihf.goalkeeper.pulled'], text: 'A team may remove its goalkeeper and substitute another skater, who does not have the goalkeeper’s privileges.' },
    { type: 'claim', cls: 'M', sources: ['asness-2018-pulling-goalie'], text: 'Asness and Brown model two average teams at full strength with constant scoring probabilities per 10-second interval from the 2015-16 NHL season: 0.65% for each team with both goaltenders in; with one pulled, 1.18% for the team with the extra attacker and 2.58% for the team that keeps its goaltender. Valuing a win at 2 points, a tie after regulation at 1.5 and a loss at 0, and assuming no momentum, the model says to pull at 5:40 remaining when down one goal and at 11:40 when down two. Its stated gain over never pulling is 0.02 points per game, 1.76 over 82 games.' },
    { type: 'claim', cls: 'M', sources: ['beaudoin-2010-pulling-goalie'], text: 'Beaudoin and Swartz simulate games with exponential times to goals and penalties and rates from the 2007-08 season, and compare named strategies by average standings points. Pulling whenever trailing with less than three minutes left averages 84.7 points per 82 games against 83.7 for the usual practice. The authors compare listed strategies and do not claim an optimum.' },
    { type: 'prose', text: 'Both are models, and they agree in direction. Their key input does not agree: one goal per 8.5 minutes at 6-on-5 in the first paper; 1.18% per 10 seconds, which is one goal per roughly 14 minutes, in the second (the Academy’s arithmetic). That input rests on little ice time, in moments coaches chose. The models tell you what follows from a rate; they cannot tell you the rate.' },
    { type: 'task', taskId: 'first-statistics.pull-time' },
    { type: 'task', taskId: 'first-statistics.explain-plus-minus' },
  ],
};

const seminar: Lesson = {
  id: 'first-statistics.2-seminar-what-shots-measure',
  courseId: 'first-statistics',
  mode: 'seminar',
  title: 'Seminar: what do the counts measure?',
  minutes: 60,
  summary: 'Three contested questions — shot attempts and possession, the future of plus-minus, and the timing of the goaltender pull — with typed positions.',
  concepts: ['corsi', 'plus-minus', 'expected-goals', 'score-effects', 'zone-entry-data'],
  blocks: [
    {
      type: 'positions',
      question: 'Do shot attempts measure possession or just shooting?',
      positions: [
        { label: 'They track where the game is played', cls: 'I', sources: ['tulsky-2013-zone-entries'], argument: 'The zone-entry authors conclude that shot differential is driven almost entirely by neutral-zone play: getting the puck into the attacking zone, with control, more often than the opponent. On that reading [[corsi|Corsi]] is a trace of territorial play.' },
        { label: 'They measure shooting', cls: 'H', argument: 'An attempt is an event, not a duration. A team can hold the puck without shooting and shoot without holding it. Until [[possession]] is timed directly and compared with attempt share over many games, “Corsi is possession” is a hypothesis.' },
        { label: 'By themselves they predict modestly', cls: 'E', sources: ['macdonald-2012-expected-goals'], argument: 'On a held-out season, Fenwick and Corsi predicted a team’s goal rate slightly better than past goals did (mean squared error 0.077 and 0.078 against 0.081), and clearly worse than a model combining goals, shots, hits and face-offs (0.053).' },
      ],
    },
    {
      type: 'positions',
      question: 'Is plus-minus beyond repair?',
      positions: [
        { label: 'The raw number is', cls: 'I', sources: ['gramacy-2013-regularized-logistic'], argument: 'It measures only a player’s marginal effect, ignores sample size and is very noisy; no amount of care in reading it restores information it never contained ([[plus-minus]]).' },
        { label: 'Regression repairs it', cls: 'M', sources: ['macdonald-2011-adjusted-plus-minus', 'macdonald-2012-ridge-plus-minus'], argument: 'Adjusted plus-minus models estimate a player’s effect independent of teammates and opponents, and ridge regression with shot-based outcomes narrows the error bounds.' },
        { label: 'Repaired, it mostly says “average”', cls: 'E', sources: ['gramacy-2013-regularized-logistic'], argument: 'The regularized model reports that most players do not stand out as measurably strong contributors, positive or negative. An honest player statistic may have little to say about most players.' },
      ],
    },
    {
      type: 'positions',
      question: 'Should coaches pull the goalie earlier?',
      positions: [
        { label: 'Yes', cls: 'M', sources: ['asness-2018-pulling-goalie', 'beaudoin-2010-pulling-goalie'], argument: 'Two models with different methods and seasons both find the usual practice too late, and one explains why: a team already losing gives up little if the opponent scores again.' },
        { label: 'The inputs cannot carry it', cls: 'I', sources: ['asness-2018-pulling-goalie', 'beaudoin-2010-pulling-goalie'], argument: 'Scoring rates with the goaltender out come from 652.4 minutes in one study and 2,206 in the other, in situations coaches selected. Rates observed late, by choice, need not hold if every team pulled minutes earlier.' },
        { label: 'It depends on the rulebook', cls: 'R', rules: ['diff.points', 'nhl.goalkeeper.pulled'], argument: 'The value of a tie drives the answer, and the books differ: two points for any win in the NHL, three for a regulation win under the IIHF. The NHL also takes back the point earned for the tie from a team that pulls its goalkeeper in overtime and loses. A pull time is a statement about one points system.' },
      ],
      prompt: 'Which single measurement would most change your view?',
    },
    { type: 'task', taskId: 'first-statistics.seminar-position' },
  ],
};

const laboratory: Lesson = {
  id: 'first-statistics.3-lab-workbench',
  courseId: 'first-statistics',
  mode: 'laboratory',
  title: 'Laboratory: counting, a first model, a decision',
  minutes: 100,
  summary: 'Count by hand and check in the workbench; fit a first shot model and read its calibration; run the pull model under published rates.',
  concepts: ['corsi', 'fenwick', 'pdo', 'expected-goals', 'shooting-percentage'],
  blocks: [
    { type: 'prose', text: 'All workbench data are simulated: the league is the Academy’s model (class M) and resembles no real one. That is its use — the true goal probability of every shot is known, so a statistic can be compared with the truth.' },
    { type: 'lab', lab: 'lab-analytics', params: { tool: 'possession' }, title: 'Hand count, then check',
      brief: 'Pick one simulated game and copy out its first twenty shot attempts with team and result. By hand, compute each team’s shots on goal, Fenwick, Corsi and Corsi share. Compare with the tool’s figures for the same events and explain any difference. Then record each team’s PDO after 10 games and after the full season.' },
    { type: 'lab', lab: 'lab-analytics', params: { tool: 'xg' }, title: 'A first expected-goals model',
      brief: 'Fit a model with distance only, then add angle, then rebound and rush. For each, record where the calibration plot leaves the diagonal and in which probability range. Compare the model’s estimates with the true probabilities the simulator used. Note which true variable the model cannot see.' },
    { type: 'lab', lab: 'lab-analytics', params: { tool: 'pull' }, title: 'The pull under stated rates',
      brief: 'Enter the Asness and Brown rates: 0.65% per 10 seconds for each team at full strength; 1.18% for the extra-attacker team and 2.58% for its opponent once the goaltender is out. Record the pull time the tool gives when down one. Then lower the extra-attacker rate in steps and record how the pull time moves. Change the value of a tie and repeat once.' },
    { type: 'task', taskId: 'first-statistics.lab-workbench' },
    { type: 'task', taskId: 'first-statistics.lab-artefact' },
    { type: 'task', taskId: 'first-statistics.pdo-table' },
    { type: 'task', taskId: 'first-statistics.critique-pulled-goalie' },
  ],
};

export const lessons: Lesson[] = [lecture, seminar, laboratory];
