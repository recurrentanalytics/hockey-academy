import type { Concept } from '../schema.ts';

/** Atlas — the stick and the puck (course `stick-and-puck`, SKB 210). */
export const concepts: Concept[] = [
  {
    id: 'stickhandling', name: 'Stickhandling', de: 'Scheibenführung', department: 'skills', cls: 'E',
    definition: 'Moving the puck with the blade while skating, to keep it from opponents and place it for a pass or a shot. In a figure-eight test with motion capture, 27 players used four distinct patterns of puck movement rather than the two that were expected; varsity players finished 18% faster than recreational players without more errors.',
    sources: ['lawrie-2014-stickhandling-kinematics-stick-inertia'],
    relations: [
      { type: 'related-to', to: 'puck' },
      { type: 'related-to', to: 'dual-task' },
    ],
  },
  {
    id: 'one-timer', name: 'One-timer', de: 'Direktschuss', department: 'skills', cls: 'E',
    definition: 'A shot taken straight off a pass, without first controlling the puck. In the only study the Library found, two professional players’ one-timers were about as fast as their slap shots (38.0 against 36.4 m/s) with a shorter contact between blade and puck (0.015 against 0.020 s).',
    sources: ['swaren-2019-one-timer-slap-shot-motion-capture'],
    relations: [
      { type: 'related-to', to: 'shot-types' },
      { type: 'related-to', to: 'blade-contact-time' },
    ],
  },
  {
    id: 'guttman-scale', name: 'Guttman scale (skill test)', de: 'Guttman-Skala', department: 'skills', cls: 'M',
    definition: 'A test whose items are ordered by difficulty so that a player who passes one item is expected to pass all easier ones; the score is the number of items passed. A Czech puck-control test built this way (17 items) set standards rising from 0 items for under-7s to 9 for under-15s.',
    sources: ['chmelir-2024-puck-control-standards-age-6-15', 'chmelir-2025-puck-control-assessment-tool'],
    relations: [
      { type: 'related-to', to: 'operational-definition' },
      { type: 'related-to', to: 'performance-indicator' },
    ],
  },
  {
    id: 'dual-task', name: 'Dual task', de: 'Doppelaufgabe', department: 'skills', cls: 'E',
    definition: 'Doing two things at once — skating while handling the puck, or while reading the play. In eight boys aged 10–12, skating speed and obstacle clearance fell as stickhandling, a visual interference task and obstacles were added one by one.',
    sources: ['fait-2011-task-complexity-stickhandling-youth'],
    relations: [
      { type: 'related-to', to: 'stickhandling' },
      { type: 'related-to', to: 'quiet-eye' },
    ],
  },
];
