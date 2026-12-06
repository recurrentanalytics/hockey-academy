import type { Task } from '../../schema.ts';
import { CLASS_CHOICES, classChoice } from '../../classes.ts';

const C = 'your-first-game';

/** GIA 100 — eight recall items (automatic), one written account and one game report (rubric). */
export const tasks: Task[] = [
  {
    id: `${C}.position-names`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['centre', 'winger', 'defenceman', 'goaltender', 'regulation-vs-convention'], rules: ['nhl.team.dressedPlayers'],
    prompt: 'Which of these position names appear in the NHL Official Rules 2026-27?',
    choices: ['Centre, wings and defence', 'Skaters and goalkeepers only', 'Forwards and defence only', 'All five positions, each with its duties'],
    answer: 1,
    explanation: 'The rulebook speaks only of skaters and goalkeepers (e.g. Rule 5.1: “eighteen (18) skaters and two (2) goalkeepers”). Centre, wing and defence are coaching convention.',
  },
  {
    id: `${C}.change-distance`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['line-change'], rules: ['nhl.changeOnTheFly'],
    prompt: 'During play, how close to the bench (in feet) must the player leaving the ice be for a change to be legal under NHL Rule 74.1?',
    numeric: { value: 5, tolerance: 0.01, unit: 'ft' },
    explanation: 'Within five feet of the bench, and out of the play (Rule 74.1). The IIHF book gives 1.50 m.',
  },
  {
    id: `${C}.clock-stops`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['game-structure'], rules: ['nhl.gameClock.stoppages', 'nhl.game.periods'],
    prompt: 'True or false: in the NHL the game clock keeps running between a whistle and the next face-off.',
    choices: ['True', 'False'], answer: 1,
    explanation: 'False. The Game Timekeeper starts the clock with the drop of the puck and stops it on the whistle or a goal (Rules 34.1, 76.9); the three twenty-minute periods are “of actual play” (Rule 77.1).',
  },
  {
    id: `${C}.timeout`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['game-structure'], rules: ['nhl.timeout'],
    prompt: 'How many seconds does an NHL team time-out last?',
    numeric: { value: 30, tolerance: 0.01, unit: 's' },
    explanation: 'Thirty seconds, one per team per game, taken at a normal stoppage (Rule 87.1).',
  },
  {
    id: `${C}.restart-after`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['icing', 'face-off'], rules: ['nhl.icing.faceoffChoice', 'nhl.icing.noLineChange'],
    prompt: 'Team A ices the puck. What follows under the NHL rules?',
    choices: [
      'A face-off at centre ice; both teams may change.',
      'A face-off in A’s defending zone, at the dot B chooses; A may not change players.',
      'A face-off in B’s zone; A chooses the dot.',
      'Play continues; icing only costs A the next face-off.',
    ],
    answer: 1,
    explanation: 'After an icing the attacking team chooses the end-zone dot (Rule 81.2) and the team that iced may not make a line change. That is why tired players ice the puck at their peril.',
  },
  {
    id: `${C}.points-table`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['overtime', 'shootout', 'game-structure'], rules: ['nhl.points.system', 'nhl.overtime.regularSeason', 'nhl.shootout.format'],
    prompt: 'An NHL regular-season game is tied after sixty minutes and B wins the shootout. How many standings points do A and B earn together?',
    numeric: { value: 3, tolerance: 0.01, unit: 'points' },
    explanation: 'Two for the winner and one for the team that loses in overtime or the shootout (Rule 78.1, 84.1): three in all, against two for a game decided in regulation.',
  },
  {
    id: `${C}.delayed-penalty`, format: 'multiple-choice', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['delayed-penalty', 'on-ice-officials'], rules: ['nhl.delayedPenalty', 'nhl.signals'],
    prompt: 'A defender of team B trips an attacker of team A, and A keeps the puck. The Referee raises his arm. When does he blow the whistle?',
    choices: ['Immediately', 'When team B gains control of the puck', 'At the next icing', 'When team A shoots'],
    answer: 1,
    explanation: 'Rule 15.1: the Referee signals the delayed calling of a penalty and blows his whistle when the team to be penalised gains control of the puck. The signal (Rule 29) is the non-whistle arm extended fully above the head.',
  },
  {
    id: `${C}.max-assists`, format: 'short-answer', grading: 'auto', kind: 'short', level: 1,
    concepts: ['goals-and-assists', 'game-sheet'], rules: ['nhl.assists'],
    prompt: 'At most how many assists can be credited on one NHL goal?',
    numeric: { value: 2, tolerance: 0.01, unit: 'assists' },
    explanation: 'Two: to the player or players “(maximum two)” who touched the puck before the scorer, provided no defender played or controlled it in between (Rule 78.3).',
  },
  {
    id: `${C}.six-a-side-class`, format: 'evidence-classification', grading: 'auto', kind: 'choice', level: 1,
    concepts: ['regulation-vs-convention', 'evidence-classes'], rules: ['nhl.overtime.regularSeason'],
    prompt: 'As the Academy reads the NHL Official Rules 2026-27, which evidence class fits the statement “At full strength each NHL team has five skaters and a goaltender on the ice”?',
    choices: CLASS_CHOICES, answer: classChoice('I'), alsoAccept: [classChoice('C')],
    explanation: 'No sentence of the rulebook states it; it is inferred from rules that speak of four against four or three skaters and one goalkeeper. A statement the Academy infers from the text is I. C is accepted as an argument that it is universal practice, but R is not: R is for what a rule says.',
  },
  {
    id: `${C}.stoppage-account`, format: 'conceptual-explanation', grading: 'rubric', kind: 'open', level: 2,
    concepts: ['game-structure', 'face-off', 'icing', 'offside', 'delayed-penalty', 'minor-penalty'],
    rules: ['nhl.gameClock.stoppages', 'nhl.icing.faceoffChoice', 'nhl.icing.noLineChange', 'nhl.delayedPenalty', 'nhl.penalty.minor', 'nhl.puckOutOfPlay'],
    minWords: 150,
    prompt: 'Explain to someone watching for the first time, in 150–250 words, what happens in this passage of an NHL game and why: A clears the puck from its own end the length of the ice and play is stopped; after the face-off, a B defender trips an A forward while A has the puck, and an official raises an arm; A keeps the puck for ten seconds, then a B player touches it. Cite the rules.',
    rubric: [
      { id: 'icing', criterion: 'The icing', max: 3, full: 'Names the icing; the face-off in A’s end at the dot B chooses (81.2); A may not change.', partial: 'Names the icing without the restart or the change rule.' },
      { id: 'delayed', criterion: 'The delayed penalty', max: 3, full: 'Raised arm = delayed penalty; play continues until B gains control (15.1); then a minor to B, A on the power play (16.1).', partial: 'Names the penalty without the delay or the strength.' },
      { id: 'clock', criterion: 'The clock', max: 2, full: 'The clock stops at both whistles and restarts with the drop of the puck (34.1, 76.9).', partial: 'Mentions one stoppage.' },
      { id: 'clarity', criterion: 'For a beginner', max: 2, full: 'Plain words, every term explained once.', partial: 'Correct but assumes vocabulary.' },
    ],
    examinerNotes: 'nhl.icing.definition and nhl.icing.faceoffChoice (Rule 81.2: the attacking team chooses the end-zone dot); nhl.icing.noLineChange (the offending team may not change). nhl.delayedPenalty (Rule 15.1: arm raised; whistle when the team to be penalised gains control). nhl.penalty.minor (Rule 16.1: two minutes, no substitute; ends early on a power-play goal). nhl.gameClock.stoppages (Rules 34.1, 76.9). Do not credit claims about which official makes which call beyond the rules cited: the Academy holds no verified text assigning icing to the Linesperson except the hybrid-icing decision (nhl.icing.hybrid).',
  },
  {
    id: `${C}.rule-or-inference`, format: 'conceptual-explanation', grading: 'rubric', kind: 'open', level: 2,
    concepts: ['regulation-vs-convention', 'evidence-classes', 'on-ice-officials'],
    rules: ['nhl.officials.onIce', 'nhl.team.dressedPlayers', 'nhl.overtime.regularSeason'],
    minWords: 150,
    prompt: 'In 150–250 words: label the statements “an NHL team dresses eighteen skaters and two goalkeepers”, “an NHL game is refereed by two Referees and two Linespersons” and “each team has five skaters and a goaltender on the ice” with an evidence class, and justify each label from what the rulebook says or does not say.',
    rubric: [
      { id: 'dressed', criterion: 'Dressed players', max: 2, full: 'R: stated in Rule 5.1.', partial: 'R without the rule.' },
      { id: 'officials', criterion: 'The officials', max: 4, full: 'Not stated in a sentence; implied by Rules 31.11 and 32.6 (the “one Referee, two Linespersons system” when a Referee is hurt). Either I (inference from text) or R with an explicit note that it is implied; the reasoning matters more than the letter.', partial: 'A label without the reason.' },
      { id: 'six', criterion: 'Six a side', max: 2, full: 'I (or C with an argument): no sentence states it; inferred from rules such as 84.1.', partial: 'R, or no reason.' },
      { id: 'method', criterion: 'Method', max: 2, full: 'Distinguishes what a text says from what a reader infers, and says how one would check.', partial: 'Implicit only.' },
    ],
    examinerNotes: 'nhl.team.dressedPlayers (Rule 5.1, verbatim: “eighteen (18) skaters and two (2) goalkeepers”). nhl.officials.onIce: the Academy records the crew of two Referees and two Linespersons as implied by Rules 31.11 and 32.6; no sentence states the number. The Academy searched the 2026-27 text for a statement of five skaters and one goalkeeper and found none (record nhl.players.onIce, not found); nhl.overtime.regularSeason gives “three (3) skaters and one (1) goalkeeper” for overtime. Reward reasoning about the difference between stated and implied; do not penalise a well-argued C for the third statement.',
  },
  {
    id: `${C}.game-report`, format: 'video-analysis', grading: 'rubric', kind: 'open', level: 4, lab: 'gamelog',
    concepts: ['game-structure', 'line-change', 'strength-state', 'face-off'],
    rules: ['nhl.gameClock.stoppages', 'nhl.changeOnTheFly', 'nhl.penalty.minor'],
    minWords: 200,
    prompt: 'Watch a complete game with the Game Log at level 1 and submit the report. Then write 200–300 words: how the game was decided, the stoppages you counted by cause and what surprised you about them, one penalty from the call to the end of the power play, and one question you could not answer.',
    rubric: [
      { id: 'record', criterion: 'The record', max: 3, full: 'A complete report: teams and league from the Almanac, final score, stoppages counted by cause through the whole game.', partial: 'Partial counts or a missing period.' },
      { id: 'penalty', criterion: 'One penalty followed through', max: 3, full: 'Infraction, signal, strength on the ice during it and how it ended (time served or a goal), consistent with the rules.', partial: 'The penalty described without the strength or the end.' },
      { id: 'decided', criterion: 'How the game was decided', max: 2, full: 'Regulation, overtime or shootout named, with the points that follow in that league.', partial: 'Result without the points.' },
      { id: 'question', criterion: 'An honest question', max: 2, full: 'A specific question the student could not answer from the course, stated so that it could be looked up.', partial: 'A vague question.' },
    ],
    examinerNotes: 'The artefact is the student’s own record; there is no answer key for the game. Check internal consistency: a minor ends after two minutes or on a power-play goal (nhl.penalty.minor, nhl.penalty.minorEndsOnGoal); changes during play are legal within five feet of the bench (nhl.changeOnTheFly); the clock stops at whistles (nhl.gameClock.stoppages). If the game was in another league, accept that league’s rules where the student cites them, and note where the Academy holds no verified text for it.',
  },
];
