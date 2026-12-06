import { COURSES, course as courseById } from './index.ts';
import type { Course } from './schema.ts';

/**
 * The learning path (docs/VISION.md): four levels, each passing through three strands.
 * Every course of the catalogue appears exactly once. Order within a strand is the suggested order of study.
 */
export type Strand = 'game' | 'world' | 'depth';
export interface Level { id: 1 | 2 | 3 | 4; title: string; goal: string; courses: Record<Strand, string[]> }

export const STRAND_LABEL: Record<Strand, string> = { game: 'The Game', world: 'The World', depth: 'The Depth' };
export const STRAND_AIM: Record<Strand, string> = {
  game: 'Rules, positions, how a game runs; then technique, tactics and goaltending.',
  world: 'History, leagues, teams, competitions and cultures: where the game comes from and who plays it.',
  depth: 'Physics, numbers, data and research.',
};

export const LEVELS: Level[] = [
  {
    id: 1, title: 'Spectator', goal: 'Follow a game and miss nothing.',
    courses: {
      game: ['your-first-game', 'rules-and-rink', 'positions-and-structure', 'watching-the-game'],
      world: ['hockey-world-today', 'history-of-the-game'],
      depth: [],
    },
  },
  {
    id: 2, title: 'Connoisseur', goal: 'Understand why things happen.',
    courses: {
      game: ['skating-stride', 'skating-edges', 'stick-and-puck', 'shooting-mechanics', 'equipment-and-materials', 'goaltending-geometry', 'principles-of-play'],
      world: ['international-hockey', 'womens-hockey', 'para-ice-hockey', 'equipment-evolution'],
      depth: ['hockey-knowledge', 'first-statistics', 'biomechanics-of-movement', 'chance-and-expected-goals'],
    },
  },
  {
    id: 3, title: 'Analyst', goal: 'Recognise systems and judge them.',
    courses: {
      game: ['forechecking', 'backchecking', 'breakouts-and-regroups', 'neutral-zone-systems', 'defensive-zone-coverage', 'offensive-zone-systems', 'support-and-space', 'goaltending-movement', 'power-play', 'penalty-killing', 'zone-entries-and-exits', 'transition-game'],
      world: ['leagues-and-economics'],
      depth: ['hockey-data', 'shot-metrics', 'expected-goals', 'entry-and-exit-data', 'video-and-error-analysis'],
    },
  },
  {
    id: 4, title: 'Researcher', goal: 'Ask your own questions and answer them.',
    courses: {
      game: ['perception-and-anticipation', 'decision-making', 'roles-and-communication', 'tactical-adaptation', 'goaltending-reading-release', 'coaching-methodology', 'practice-design', 'player-development', 'talent-and-scouting', 'leadership-and-preparation'],
      world: ['ethics-and-society'],
      depth: ['exercise-physiology', 'intermittent-performance', 'neuromuscular-performance', 'recovery-and-periodization', 'motor-learning', 'sports-psychology', 'injury-science', 'statistical-modelling', 'player-evaluation', 'tracking-and-spatial-analytics', 'research-literature-review', 'research-design', 'research-analysis', 'final-project'],
    },
  },
];

/** Interleaves the strands within a level, then moves a course behind its prerequisites (stable topological order). */
export function pathOrder(levels: Level[], prereqs: (id: string) => string[]): string[] {
  const out: string[] = [];
  for (const l of levels) {
    const s = (['game', 'world', 'depth'] as Strand[]).map((k) => l.courses[k]);
    const pending: string[] = [];
    for (let i = 0; i < Math.max(...s.map((a) => a.length)); i++) for (const a of s) if (a[i]) pending.push(a[i]);
    const inLevel = new Set(pending);
    while (pending.length) {
      const i = pending.findIndex((c) => prereqs(c).every((p) => !inLevel.has(p) || out.includes(p)));
      out.push(...pending.splice(i < 0 ? 0 : i, 1));
    }
  }
  return out;
}

export function placeOf(courseId: string): { level: Level; strand: Strand } | undefined {
  for (const level of LEVELS) for (const strand of Object.keys(level.courses) as Strand[]) if (level.courses[strand].includes(courseId)) return { level, strand };
  return undefined;
}

const pre = new Map(COURSES.map((c) => [c.id, c.prerequisites]));
export const PATH_ORDER: string[] = pathOrder(LEVELS, (id) => pre.get(id) ?? []);

/** The next course to study: the first on the path that is open and not done; and the first course before it still in preparation. */
export function nextOnPath(done: (id: string) => boolean): { open?: Course; firstGap?: Course } {
  let firstGap: Course | undefined;
  for (const id of PATH_ORDER) {
    const c = courseById(id); if (!c || done(id)) continue;
    if (c.status === 'open') return { open: c, firstGap };
    firstGap ??= c;
  }
  return { firstGap };
}
