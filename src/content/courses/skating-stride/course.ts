import type { Course } from '../../schema.ts';

export const course: Course = {
  id: 'skating-stride',
  code: 'SKB 201',
  title: 'Skating Mechanics I: Stride, Glide and Acceleration',
  department: 'skills',
  phase: 2,
  status: 'open',
  description: 'How a skater generates speed: why the push goes to the side, the phases of the forward stride and how rate and length change with speed, the start from rest, and how fast players actually skate in games. The stride is treated as a physical problem of producing force against a surface chosen for its low friction, and every measured number comes with the study, the sample and what was measured.',
  outcomes: [
    'Explain why a skater must push to the side to travel forwards, and compute the forward share of a push for a given blade angle.',
    'Describe the phases of the forward stride and how stride rate, stride length and support times change with speed and calibre.',
    'Compare the mechanics of the first strides of a start with those of skating at speed, with the measured times and their samples.',
    'Name the joint actions that kinematic studies of skating measured, on whom, and what such a study can and cannot show.',
  ],
  prerequisites: ['rules-and-rink', 'biomechanics-of-movement'],
  lessons: [
    'skating-stride.1-push-sideways',
    'skating-stride.2-the-stride',
    'skating-stride.3-the-start',
    'skating-stride.4-speed-in-the-game',
    'skating-stride.5-seminar-legs-or-technique',
    'skating-stride.6-lab-fit-a-sprint',
  ],
  examTaskIds: [
    'skating-stride.forward-share',
    'skating-stride.why-sideways',
    'skating-stride.rate-or-length',
    'skating-stride.double-support',
    'skating-stride.glide-share',
    'skating-stride.average-speed',
    'skating-stride.strength-class',
    'skating-stride.speed-compare',
    'skating-stride.explain-push',
    'skating-stride.legs-or-technique',
    'skating-stride.fit-report',
  ],
  research: {
    question: 'What separates a fast skater from a slow one, and how would you show it?',
    brief: 'From the Library’s skating studies, list what each measured, on whom and with what instrument. Say which differences between fast and slow skaters are measured, which are associations and which are explanations offered by the authors. Design one measurement — with a phone camera, a stopwatch and a measured distance — that a student could make at a public skating session, and say what it could and could not show.',
  },
  crossLinks: ['biomechanics-of-movement', 'skating-edges', 'watching-the-game'],
};
