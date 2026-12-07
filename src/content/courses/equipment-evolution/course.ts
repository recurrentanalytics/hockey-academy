import type { Course } from '../../schema.ts';

export const course: Course = {
  id: 'equipment-evolution',
  code: 'HST 720',
  title: 'The Evolution of Equipment',
  department: 'studies',
  phase: 7,
  status: 'open',
  description: 'How the stick, the skate, the goaltender’s pads and mask, the helmet, the visor and the neck guard came to be what they are — and how the rulebook answered each change. The course follows the curved blade from a split stick in a Chicago practice to the three-quarter-inch limit, the goaltender’s pads from cricket to the measured leg, and protection from Plante’s mask to the grandfathered rules of 1979, 2013 and 2026. It reads company histories, encyclopedias and league pages for what each can vouch for, and keeps disputed firsts disputed.',
  outcomes: [
    'Trace the development of one piece of equipment and its effect on play, with dated sources.',
    'Explain how a change in equipment prompted a change in the rules, or the reverse.',
    'Evaluate a claim that an innovation changed the game, and say what would support it.',
    'Distinguish what a manufacturer, an encyclopedia, a newspaper and a league can each vouch for.',
  ],
  prerequisites: ['history-of-the-game', 'equipment-and-materials'],
  lessons: [
    'equipment-evolution.1-the-curved-blade',
    'equipment-evolution.2-sticks-skates-ice',
    'equipment-evolution.3-the-goaltender',
    'equipment-evolution.4-protection',
    'equipment-evolution.5-seminar-did-equipment-change-the-game',
    'equipment-evolution.6-lab-a-timeline',
  ],
  examTaskIds: [
    'equipment-evolution.hook',
    'equipment-evolution.first-limit',
    'equipment-evolution.which-first',
    'equipment-evolution.plante',
    'equipment-evolution.pad-width',
    'equipment-evolution.grandfather',
    'equipment-evolution.scoring-class',
    'equipment-evolution.explain-curve',
    'equipment-evolution.innovation-claim',
    'equipment-evolution.timeline-report',
  ],
  research: {
    question: 'Did a change of equipment change how the game is played?',
    brief: 'Choose one change — the curved blade, the composite stick, the goaltender’s equipment limits of 2005 or 2018, or the visor rule. Set out the dated record of the change and of any rule that answered it, with the kind of source for each. Then state what would show that the change altered play (scoring, shot types, injuries), which data would test it, and what else changed in the same seasons that the test must allow for.',
  },
  crossLinks: ['equipment-and-materials', 'history-of-the-game', 'goaltending-geometry', 'shooting-mechanics'],
};
