import { createContext, useContext } from 'react';
import type { VideoProject } from '../engine/project.ts';
import type { InOut } from '../engine/time.ts';
import type { PlayerController } from './player.ts';

export const TABS = [
  { id: 'mark', label: 'Mark' },
  { id: 'markers', label: 'Markers' },
  { id: 'clips', label: 'Clips' },
  { id: 'tracking', label: 'Tracking' },
  { id: 'decisions', label: 'Decisions' },
  { id: 'summary', label: 'Summary' },
  { id: 'compare', label: 'Compare' },
  { id: 'report', label: 'Report' },
  { id: 'project', label: 'Project' },
] as const;
export type TabId = (typeof TABS)[number]['id'];

export interface Studio {
  project: VideoProject;
  /** Change the project. Edits sharing a `coalesce` key within a short time count as one step for Undo. */
  apply: (fn: (p: VideoProject) => VideoProject, coalesce?: string) => void;
  player: PlayerController;
  /** the object URL of the selected local file, if one is loaded */
  url: string | null;
  /** the video is loaded and can be played */
  hasVideo: boolean;
  /** the player's duration when loaded, otherwise the duration recorded in the project */
  duration: number;
  /** current video time (falls back to 0 with no video) */
  now: () => number;
  /** show the main player (leaving the comparison if needed) and go to a time */
  seek: (t: number) => void;
  playClip: (clipId: string, loop?: boolean) => void;
  tab: TabId;
  setTab: (t: TabId) => void;
  selectedMarker: string | null;
  selectMarker: (id: string | null) => void;
  editingClip: string | null;
  setEditingClip: (id: string | null) => void;
  io: InOut;
  setIo: (io: InOut) => void;
  mark: () => void;
  markIn: () => void;
  markOut: () => void;
  saveClip: () => void;
  /** one line of feedback under the player */
  say: (message: string) => void;
}

export const StudioContext = createContext<Studio | null>(null);
export function useStudio(): Studio {
  const s = useContext(StudioContext);
  if (!s) throw new Error('useStudio must be used inside the studio');
  return s;
}
