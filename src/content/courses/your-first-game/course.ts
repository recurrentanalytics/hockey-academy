import type { Course } from '../../schema.ts';

export const course: Course = {
  id: 'your-first-game',
  code: 'GIA 100',
  title: 'Your First Game',
  department: 'intelligence',
  phase: 1,
  status: 'open',
  description: 'The starting point for a student who has never followed a hockey game: who is on the ice and why players change so often, how a game is divided into periods and stoppages, what the officials signal, and what the game sheet records. Every rule is read from the NHL 2026-27 rulebook; the course ends with the first complete game, watched with the Game Log.',
  outcomes: [
    'Follow a complete game and say at any stoppage why play stopped and how it restarts.',
    'Name the positions on the ice, recognise a line change and say which of these the rules fix and which are convention.',
    'Recognise the officials, the delayed-penalty signal and the strength on the ice after a penalty.',
    'Read a game sheet: goals with their assists, penalties with their minutes, and what the rules leave undefined.',
  ],
  prerequisites: [],
  lessons: [
    'your-first-game.1-on-the-ice',
    'your-first-game.2-how-a-game-runs',
    'your-first-game.3-officials',
    'your-first-game.4-game-sheet',
    'your-first-game.5-seminar-what-the-rules-say',
    'your-first-game.6-lab-first-game',
  ],
  examTaskIds: [
    'your-first-game.change-distance',
    'your-first-game.clock-stops',
    'your-first-game.timeout',
    'your-first-game.delayed-penalty',
    'your-first-game.max-assists',
    'your-first-game.six-a-side-class',
    'your-first-game.restart-after',
    'your-first-game.points-table',
    'your-first-game.stoppage-account',
    'your-first-game.rule-or-inference',
    'your-first-game.game-report',
  ],
  research: {
    question: 'How often does play stop in a game, and for what?',
    brief: 'Watch two complete games of the same league and count every stoppage by its cause with the Game Log counters. Compare the two games, say what your counts can and cannot show about the league, and name what a second observer would need to agree with you.',
  },
  crossLinks: ['rules-and-rink', 'positions-and-structure', 'hockey-world-today'],
};
