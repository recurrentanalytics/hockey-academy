import type { Course } from '../../schema.ts';

export const course: Course = {
  id: 'international-hockey',
  code: 'HST 702',
  title: 'International Hockey: Competitions, Cultures and Traditions',
  department: 'studies',
  phase: 7,
  status: 'open',
  description: 'The game between nations: the Olympic tournament from 1920 to Milano Cortina 2026, the IIHF World Championships and the World Juniors, the best-on-best tournaments that began with the Canada Cup, and the meetings of Soviet and North American hockey. The course sets the IIHF and NHL rulebooks side by side, and asks what the stories about national schools of play rest on. Every result links to the record it was read in; where sources disagree, the course says so.',
  outcomes: [
    'Describe the principal international competitions — Olympic, World Championship, World Junior and best-on-best — the bodies that run them and who may play in them.',
    'Compare the rules of international and NHL play and say which differences could change how the game is played, and what evidence there is that they do.',
    'Examine a claim about a national style or school of play for the evidence behind it, and separate a documented fact from a characterisation.',
  ],
  prerequisites: ['history-of-the-game'],
  lessons: [
    'international-hockey.1-olympic-tournament',
    'international-hockey.2-world-championships',
    'international-hockey.3-best-on-best',
    'international-hockey.4-two-rulebooks',
    'international-hockey.5-schools-of-play',
    'international-hockey.6-seminar-national-styles',
    'international-hockey.7-lab-a-tournament',
  ],
  examTaskIds: [
    'international-hockey.canada-golds',
    'international-hockey.boycott',
    'international-hockey.wjc-official',
    'international-hockey.titles-counting',
    'international-hockey.first-best-on-best',
    'international-hockey.iihf-points',
    'international-hockey.fight-rule',
    'international-hockey.greatest-game-class',
    'international-hockey.why-best-on-best',
    'international-hockey.style-critique',
    'international-hockey.tournament-report',
  ],
  research: {
    question: 'Is there such a thing as a national style of play, and how could you tell?',
    brief: 'Choose one nation. Collect from the Library what is documented about how its players are developed and how its teams have done, and what is said about how they play — and by whom. Then state one characterisation of its style as a hypothesis, and say which measurement from game data (the Game Log, tracking or event data) could test it, and what result would contradict it.',
  },
  crossLinks: ['history-of-the-game', 'hockey-world-today', 'rules-and-rink', 'womens-hockey'],
};
