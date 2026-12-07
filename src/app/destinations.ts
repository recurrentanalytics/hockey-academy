/** Every destination of the Academy, in one registry. Pages are loaded on demand. */
import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

export interface Destination {
  id: string;
  code: string;
  label: string;
  group: 'Institute' | 'Study' | 'Laboratories' | 'Records';
  blurb: string;
  page: LazyExoticComponent<ComponentType>;
  /** drawn without the navigation rail (television / gallery use) */
  chromeless?: boolean;
  wide?: boolean;
}

export const DESTINATIONS: Destination[] = [
  { id: 'academy', code: '00', label: 'Academy', group: 'Institute', blurb: 'Your standing in the institute.', page: lazy(() => import('../pages/Home.tsx')) },
  { id: 'curriculum', code: '01', label: 'Curriculum', group: 'Institute', blurb: 'Eight phases, seven departments, honest status.', page: lazy(() => import('../pages/Curriculum.tsx')) },
  { id: 'atlas', code: '02', label: 'Atlas', group: 'Institute', blurb: 'The knowledge graph of concepts.', page: lazy(() => import('../pages/Atlas.tsx')), wide: true },
  { id: 'library', code: '03', label: 'Research Library', group: 'Institute', blurb: 'Verified sources, rules and glossary.', page: lazy(() => import('../pages/Library.tsx')) },
  { id: 'almanac', code: '04', label: 'Almanac', group: 'Institute', blurb: 'Leagues, competitions and their history, as verified.', page: lazy(() => import('../pages/Almanac.tsx')) },

  { id: 'lecture', code: '10', label: 'Lecture Hall', group: 'Study', blurb: 'Lectures, seminars and laboratory briefs.', page: lazy(() => import('../pages/Lecture.tsx')) },
  { id: 'examinations', code: '11', label: 'Examination Office', group: 'Study', blurb: 'Recall, written work and examinations.', page: lazy(() => import('../pages/Examinations.tsx')) },
  { id: 'transcript', code: '12', label: 'Academic Transcript', group: 'Study', blurb: 'Competencies and the evidence behind them.', page: lazy(() => import('../pages/Transcript.tsx')) },
  { id: 'faculty', code: '13', label: 'Faculty Office', group: 'Study', blurb: 'Advisor, Dean, Examiner and Supervisor workflows.', page: lazy(() => import('../pages/Faculty.tsx')) },
  { id: 'gamelog', code: '14', label: 'Game Log', group: 'Study', blurb: 'Watch real games with a companion; keep your reports.', page: lazy(() => import('../pages/GameLog.tsx')) },
  { id: 'team', code: '15', label: 'Your Team', group: 'Study', blurb: 'Follow one NHL or PWHL team; watch its games with the Game Log.', page: lazy(() => import('../pages/Team.tsx')) },

  { id: 'lab-tactics', code: 'L1', label: 'Tactical Rink Lab', group: 'Laboratories', blurb: 'Systems as experiments: space control and passing lanes.', page: lazy(() => import('../labs/tactics/index.tsx')), wide: true },
  { id: 'lab-3d', code: 'L2', label: '3D Hockey Lab', group: 'Laboratories', blurb: 'The rink and its scenarios in three dimensions.', page: lazy(() => import('../labs/three/index.tsx')), wide: true },
  { id: 'lab-goalie', code: 'L3', label: 'Goaltending Geometry', group: 'Laboratories', blurb: 'The geometry of the save.', page: lazy(() => import('../labs/goalie/index.tsx')), wide: true },
  { id: 'lab-analytics', code: 'L4', label: 'Analytics Workbench', group: 'Laboratories', blurb: 'Shot maps, expected goals, inference with known truth.', page: lazy(() => import('../labs/analytics/index.tsx')), wide: true },
  { id: 'lab-biomechanics', code: 'L5', label: 'Biomechanics Lab', group: 'Laboratories', blurb: 'Physical models of skating, shooting and the puck.', page: lazy(() => import('../labs/biomechanics/index.tsx')), wide: true },
  { id: 'lab-video', code: 'L6', label: 'Video Analysis', group: 'Laboratories', blurb: 'Annotate your own footage, locally.', page: lazy(() => import('../labs/video/index.tsx')), wide: true },
  { id: 'lab-drills', code: 'L7', label: 'Drill Designer', group: 'Laboratories', blurb: 'Design, document and export practice drills.', page: lazy(() => import('../labs/drills/index.tsx')), wide: true },

  { id: 'exhibition', code: 'EX', label: 'Exhibition', group: 'Records', blurb: 'A gallery for the television.', page: lazy(() => import('../pages/Exhibition.tsx')), chromeless: true },
  { id: 'records', code: 'RC', label: 'Records & Settings', group: 'Records', blurb: 'Export, import, theme, units.', page: lazy(() => import('../pages/Records.tsx')) },
];

export const GROUPS = ['Institute', 'Study', 'Laboratories', 'Records'] as const;
export const destination = (id: string) => DESTINATIONS.find((d) => d.id === id);
