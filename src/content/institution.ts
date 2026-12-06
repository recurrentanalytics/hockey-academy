import type { Department, Phase } from './schema.ts';

export const DEPARTMENTS: Department[] = [
  { id: 'skills', numeral: 'I', prefix: 'SKB', name: 'Hockey Skills & Biomechanics',
    aim: 'Why movements work, not only what players do.',
    subjects: ['Skating mechanics', 'Edge control', 'Acceleration and deceleration', 'Turning and transitions', 'Balance and body positioning', 'Puckhandling', 'Stick mechanics', 'Passing and receiving', 'Shooting mechanics', 'Goaltending mechanics', 'Movement efficiency', 'Equipment and material science'] },
  { id: 'tactics', numeral: 'II', prefix: 'TAC', name: 'Tactics & Systems',
    aim: 'Compare systems; find their principles, strengths, weaknesses and the situations they suit.',
    subjects: ['Offensive and defensive principles', 'Forechecking systems', 'Backchecking', 'Breakouts and regroups', 'Neutral-zone systems', 'Offensive-zone systems', 'Defensive-zone coverage', 'Power play', 'Penalty killing', 'Zone entries and exits', 'Transition game', 'Tactical adaptation', 'In-game adjustments'] },
  { id: 'intelligence', numeral: 'III', prefix: 'GIA', name: 'Game Intelligence & Analysis',
    aim: 'Why a situation develops as it does, and which alternatives existed.',
    subjects: ['Scanning and perception', 'Anticipation', 'Decision-making under pressure', 'Spatial awareness', 'Time and space management', 'Off-puck movement', 'Support play', 'Player roles', 'Tactical communication', 'Game reading', 'Video-based analysis', 'Error analysis'] },
  { id: 'science', numeral: 'IV', prefix: 'SSP', name: 'Sports Science & Performance',
    aim: 'The science itself, not training advice.',
    subjects: ['Exercise physiology', 'Energy systems', 'Biomechanics', 'Neuromuscular performance', 'Strength and power', 'Speed and agility', 'Repeated high-intensity efforts', 'Aerobic conditioning', 'Recovery', 'Periodization', 'Motor learning', 'Sports psychology', 'Injury mechanisms', 'Injury prevention'] },
  { id: 'analytics', numeral: 'V', prefix: 'HAD', name: 'Hockey Analytics & Data Science',
    aim: 'Reproduce the calculation, inspect the assumption, judge the result yourself.',
    subjects: ['Data structures', 'Descriptive statistics', 'Corsi and Fenwick', 'Expected goals', 'Shot quality and location', 'Zone entries and exits', 'Possession proxies', 'Player evaluation', 'Line combinations', 'Spatial analytics', 'Player tracking', 'Team performance', 'Statistical modelling', 'Uncertainty and model validation'] },
  { id: 'coaching', numeral: 'VI', prefix: 'CPD', name: 'Coaching & Player Development',
    aim: 'How the game is taught and how players are formed.',
    subjects: ['Coaching methodology', 'Training design', 'Practice planning', 'Skill development', 'Development pathways', 'Age-specific development', 'Talent identification', 'Tactical instruction', 'Scouting', 'Team leadership', 'Coaching psychology', 'Game preparation'] },
  { id: 'studies', numeral: 'VII', prefix: 'HST', name: 'Hockey Studies',
    aim: 'The game as history, institution and culture.',
    subjects: ['History and evolution', 'Rules and officiating', 'International hockey cultures', 'NHL and European league structures', 'International competitions', 'Sport economics', 'Equipment evolution', 'Organizations', 'Ethics and societal questions', 'Comparative traditions', 'Women’s hockey', 'Para ice hockey'] },
];

export const PHASES: Phase[] = [
  { id: 1, title: 'Foundations', aim: 'The sheet, the rules, the roles, the first numbers, and how hockey knowledge is established.' },
  { id: 2, title: 'The Science of Skating and Skills', aim: 'Anatomy, mechanics and physics of the game’s movements, goaltending included.' },
  { id: 3, title: 'Tactical Foundations', aim: 'Principles of space, time, support and numbers; forecheck, backcheck, breakouts, the three zones.' },
  { id: 4, title: 'Advanced Tactics and Game Intelligence', aim: 'Special teams, entries and exits, off-puck play, decisions and adaptation.' },
  { id: 5, title: 'Sports Science and Performance', aim: 'Physiology, energy systems, motor learning, psychology, injury.' },
  { id: 6, title: 'Hockey Analytics', aim: 'From play-by-play data to validated models and honest uncertainty.' },
  { id: 7, title: 'Coaching, Scouting and Advanced Hockey Studies', aim: 'Teaching the game; leagues, economics, cultures, ethics.' },
  { id: 8, title: 'Independent Hockey Research', aim: 'An original question, a method, an analysis, a defence.' },
];
