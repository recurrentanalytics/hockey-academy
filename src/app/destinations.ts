/** Every destination of the Academy, in one registry. Pages are loaded on demand. */
import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

export interface Destination {
  id: string;
  code: string;
  label: string;
  group: Group;
  blurb: string;
  page: LazyExoticComponent<ComponentType>;
  /** drawn without the navigation rail (television / gallery use) */
  chromeless?: boolean;
  wide?: boolean;
}

export const DESTINATIONS: Destination[] = [
  { id: 'academy', code: '00', label: 'Academy', group: 'Today', blurb: 'Your standing in the institute.', page: lazy(() => import('../pages/Home.tsx')) },
  { id: 'records', code: 'RC', label: 'Records & Settings', group: 'Today', blurb: 'Export, import, theme, units.', page: lazy(() => import('../pages/Records.tsx')) },

  { id: 'curriculum', code: '01', label: 'Curriculum', group: 'Learn', blurb: 'Eight phases, seven departments, honest status.', page: lazy(() => import('../pages/Curriculum.tsx')) },
  { id: 'lecture', code: '10', label: 'Lecture Hall', group: 'Learn', blurb: 'Lectures, seminars and laboratory briefs.', page: lazy(() => import('../pages/Lecture.tsx')) },
  { id: 'examinations', code: '11', label: 'Examination Office', group: 'Learn', blurb: 'Recall, written work and examinations.', page: lazy(() => import('../pages/Examinations.tsx')) },
  { id: 'transcript', code: '12', label: 'Academic Transcript', group: 'Learn', blurb: 'Competencies and the evidence behind them.', page: lazy(() => import('../pages/Transcript.tsx')) },
  { id: 'faculty', code: '13', label: 'Faculty Office', group: 'Learn', blurb: 'Advisor, Dean, Examiner and Supervisor workflows.', page: lazy(() => import('../pages/Faculty.tsx')) },

  { id: 'team', code: '15', label: 'Your Team', group: 'Watch', blurb: 'Follow one NHL or PWHL team; watch its games with the Game Log.', page: lazy(() => import('../pages/Team.tsx')) },
  { id: 'gamelog', code: '14', label: 'Game Log', group: 'Watch', blurb: 'Watch real games with a companion; keep your reports.', page: lazy(() => import('../pages/GameLog.tsx')) },
  { id: 'exhibition', code: 'EX', label: 'Exhibition', group: 'Watch', blurb: 'A gallery for the television.', page: lazy(() => import('../pages/Exhibition.tsx')), chromeless: true },

  { id: 'atlas', code: '02', label: 'Atlas', group: 'Explore', blurb: 'The knowledge graph of concepts.', page: lazy(() => import('../pages/Atlas.tsx')), wide: true },
  { id: 'library', code: '03', label: 'Research Library', group: 'Explore', blurb: 'Verified sources, rules and glossary.', page: lazy(() => import('../pages/Library.tsx')) },
  { id: 'almanac', code: '04', label: 'Almanac', group: 'Explore', blurb: 'Leagues, competitions and their history, as verified.', page: lazy(() => import('../pages/Almanac.tsx')) },

  { id: 'lab-tactics', code: 'L1', label: 'Tactical Rink Lab', group: 'Labs', blurb: 'Systems as experiments: space control and passing lanes.', page: lazy(() => import('../labs/tactics/index.tsx')), wide: true },
  { id: 'lab-3d', code: 'L2', label: '3D Hockey Lab', group: 'Labs', blurb: 'The rink and its scenarios in three dimensions.', page: lazy(() => import('../labs/three/index.tsx')), wide: true },
  { id: 'lab-goalie', code: 'L3', label: 'Goaltending Geometry', group: 'Labs', blurb: 'The geometry of the save.', page: lazy(() => import('../labs/goalie/index.tsx')), wide: true },
  { id: 'lab-analytics', code: 'L4', label: 'Analytics Workbench', group: 'Labs', blurb: 'Shot maps, expected goals, inference with known truth.', page: lazy(() => import('../labs/analytics/index.tsx')), wide: true },
  { id: 'lab-biomechanics', code: 'L5', label: 'Biomechanics Lab', group: 'Labs', blurb: 'Physical models of skating, shooting and the puck.', page: lazy(() => import('../labs/biomechanics/index.tsx')), wide: true },
  { id: 'lab-video', code: 'L6', label: 'Video Analysis', group: 'Labs', blurb: 'Annotate your own footage, locally.', page: lazy(() => import('../labs/video/index.tsx')), wide: true },
  { id: 'lab-drills', code: 'L7', label: 'Drill Designer', group: 'Labs', blurb: 'Design, document and export practice drills.', page: lazy(() => import('../labs/drills/index.tsx')), wide: true },
];

export type Group = 'Today' | 'Learn' | 'Watch' | 'Explore' | 'Labs';
/** The five parts of the Academy, by what one comes to do. `home` is where the part opens. */
export const GROUP_INFO: Record<Group, { blurb: string; home: string }> = {
  Today: { blurb: 'Training, standing, what is next', home: 'academy' },
  Learn: { blurb: 'Path, lectures, examinations, transcript', home: 'curriculum' },
  Watch: { blurb: 'Your team, games, the gallery', home: 'team' },
  Explore: { blurb: 'Atlas, library, almanac', home: 'atlas' },
  Labs: { blurb: 'Seven laboratories', home: 'lab-tactics' },
};
export const GROUPS = Object.keys(GROUP_INFO) as Group[];
export const destination = (id: string) => DESTINATIONS.find((d) => d.id === id);
