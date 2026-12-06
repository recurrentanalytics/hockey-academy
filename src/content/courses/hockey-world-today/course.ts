import type { Course } from '../../schema.ts';

export const course: Course = {
  id: 'hockey-world-today',
  code: 'HST 105',
  title: 'The Hockey World Today',
  department: 'studies',
  phase: 1,
  status: 'open',
  description: 'How the game is organised now: the professional, junior, college and women’s leagues of North America and Europe and the competitions between nations; how a season is built from a regular season and playoffs and how its points are counted; how a franchise league differs from a league with promotion and relegation; and what the principal trophies are. The Almanac is the course’s reference, and every number is dated to the 2026-27 season.',
  outcomes: [
    'Place a league in its country’s pyramid and say how a team enters or leaves it.',
    'Describe how a season is decided in a franchise league and in a league with promotion and relegation, and compute standings under different points systems.',
    'Name the principal trophies and international competitions and say who contests them.',
    'Read an Almanac record and say which of its facts come from the league itself and which from an encyclopedia.',
  ],
  prerequisites: [],
  lessons: [
    'hockey-world-today.1-map',
    'hockey-world-today.2-a-season',
    'hockey-world-today.3-franchises-and-clubs',
    'hockey-world-today.4-trophies-and-nations',
    'hockey-world-today.5-seminar-closed-or-open',
    'hockey-world-today.6-lab-your-league',
  ],
  examTaskIds: [
    'hockey-world-today.nhl-games',
    'hockey-world-today.nhl-playoffs',
    'hockey-world-today.pwhl-standings',
    'hockey-world-today.del-places',
    'hockey-world-today.krefeld',
    'hockey-world-today.vezina',
    'hockey-world-today.iihf-class',
    'hockey-world-today.closed-or-open',
    'hockey-world-today.points-incentive',
    'hockey-world-today.league-profile',
  ],
  research: {
    question: 'How does the way a league is organised show in the games it produces?',
    brief: 'Choose two leagues from the Almanac, one franchise league and one with promotion and relegation. Describe from their records how a team enters, how a season is decided and how points are counted. Then name one thing you would expect to differ in their games because of it, say what evidence would test it, and mark the expectation as a hypothesis.',
  },
  crossLinks: ['history-of-the-game', 'your-first-game', 'rules-and-rink'],
};
