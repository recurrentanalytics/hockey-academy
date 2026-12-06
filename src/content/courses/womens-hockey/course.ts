import type { Course } from '../../schema.ts';

export const course: Course = {
  id: 'womens-hockey',
  code: 'HST 710',
  title: 'Women’s Hockey',
  department: 'studies',
  phase: 7,
  status: 'open',
  description: 'The women’s game from the first recorded match at Rideau Hall in 1891 to the twelve-team PWHL of 2026-27: the World Championships since 1990, the Olympic tournament since 1998, the leagues that came and went before the PWHL, the rules on body contact and face protection that set the women’s game apart, and the question how much of hockey science was done on women. Every result links to its record; where a reason is missing from the sources, the course says so rather than supplying one.',
  outcomes: [
    'Outline the development of women’s hockey and its principal competitions and leagues, with dates and sources.',
    'Identify where the rules of women’s competition differ — IIHF, Hockey Canada, USA Hockey, PWHL — and discuss the reasons given and the reasons missing.',
    'Assess how much of the scientific literature on hockey was conducted on women, and what follows for what the Academy can teach.',
  ],
  prerequisites: ['history-of-the-game'],
  lessons: [
    'womens-hockey.1-a-history',
    'womens-hockey.2-two-nations-and-the-rest',
    'womens-hockey.3-leagues',
    'womens-hockey.4-rules-of-contact',
    'womens-hockey.5-research-on-women',
    'womens-hockey.6-seminar-why-the-rules-differ',
    'womens-hockey.7-lab-count-the-library',
  ],
  examTaskIds: [
    'womens-hockey.worlds-first',
    'womens-hockey.olympic-finals',
    'womens-hockey.two-nations',
    'womens-hockey.pwhl-teams',
    'womens-hockey.walter-cup',
    'womens-hockey.contact-rules',
    'womens-hockey.research-share',
    'womens-hockey.concussion-class',
    'womens-hockey.explain-history',
    'womens-hockey.rules-reasons',
    'womens-hockey.library-count',
  ],
  research: {
    question: 'What do we know about the women’s game that was measured on women?',
    brief: 'Choose one topic the Academy teaches — skating, shooting, physical demands, injuries or game data. List the works in the Library on it, and for each the sex of the participants and the sample size. Say which statements in the Academy’s courses rest only on men, whether you would expect them to hold for women, and design the study that would settle one of them.',
  },
  crossLinks: ['history-of-the-game', 'international-hockey', 'hockey-world-today', 'skating-stride'],
};
