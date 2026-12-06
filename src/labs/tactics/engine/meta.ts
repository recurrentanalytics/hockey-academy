/** Small pure helpers around scenarios: labels, Atlas concepts, and validation of imported files. */
import type { Scenario } from './model.ts';

/** "dark F1", "white LD": how a piece is named in tables. */
export function roleOf(s: Scenario, id: string): string {
  const e = s.entities.find((x) => x.id === id);
  if (!e) return id;
  return `${e.team === 'B' ? 'white' : 'dark'} ${e.role ?? '?'}`;
}

const BY_FAMILY: Record<string, string[]> = {
  Forecheck: ['forecheck', 'pressure', 'passing-lane'],
  'Neutral zone': ['neutral-zone-trap', 'space-control', 'passing-lane'],
  Breakout: ['breakout', 'support', 'passing-lane'],
  'Defensive zone': ['space-control', 'support', 'slot'],
  'Power play': ['power-play', 'numerical-advantage', 'passing-lane'],
  'Penalty kill': ['penalty-kill', 'passing-lane', 'pressure'],
  'Offensive zone': ['overload', 'support', 'triangulation'],
  Rush: ['odd-man-rush', 'gap-control', 'numerical-advantage'],
  'Zone entry': ['controlled-entry', 'dump-and-chase', 'offside'],
  Transition: ['transition', 'backcheck', 'gap-control'],
  Rules: ['blue-line', 'centre-line'],
};
const BY_ID: Record<string, string[]> = {
  'forecheck-1-2-2': ['forecheck-1-2-2'], 'forecheck-2-1-2': ['forecheck-2-1-2'],
  'rule-offside': ['offside', 'leading-edge'], 'rule-offside-delayed': ['offside', 'delayed-offside'], 'rule-icing': ['icing', 'hybrid-icing'],
  'breakout-up': ['breakout-up'], 'breakout-wheel': ['breakout-wheel'], 'breakout-reverse': ['breakout-reverse'],
};
/** every concept id this module can file evidence under (checked against the Atlas by a test) */
export const TACTICS_CONCEPTS = [...new Set([...Object.values(BY_FAMILY).flat(), ...Object.values(BY_ID).flat(), 'space-control', 'time-to-intercept'])];

/** Atlas concepts a scenario is evidence for. A student's own scenario files under the model concepts. */
export function conceptsFor(s: Scenario): string[] {
  const fam = BY_FAMILY[s.family] ?? ['space-control', 'passing-lane', 'time-to-intercept'];
  return [...new Set([...(BY_ID[s.id] ?? []), ...fam])];
}

const isPt = (p: unknown): boolean => !!p && typeof (p as { x: unknown }).x === 'number' && typeof (p as { y: unknown }).y === 'number' && isFinite((p as { x: number }).x) && isFinite((p as { y: number }).y);

/** Check a file that claims to be a scenario; throws with a readable reason. */
export function parseScenario(raw: unknown): Scenario {
  const s = raw as Scenario;
  if (!s || typeof s !== 'object') throw new Error('not a scenario file');
  if (s.kind !== 'scenario' && s.kind !== 'drill') throw new Error('not a scenario or drill');
  if (s.standard !== 'NHL' && s.standard !== 'IIHF') throw new Error('unknown rink standard');
  if (!Array.isArray(s.entities) || !Array.isArray(s.frames) || !s.frames.length) throw new Error('no pieces or frames');
  const ids = new Set<string>();
  for (const e of s.entities) {
    if (!e || typeof e.id !== 'string' || !['player', 'puck', 'cone', 'net', 'pucks'].includes(e.kind)) throw new Error('a piece is malformed');
    ids.add(e.id);
  }
  for (const f of s.frames) {
    if (!f || typeof f.pos !== 'object' || !Array.isArray(f.marks)) throw new Error('a frame is malformed');
    for (const id of ids) if (!isPt(f.pos[id])) throw new Error(`frame "${f.title || f.id}" has no position for ${id}`);
    if (f.carrier && !ids.has(f.carrier)) throw new Error('a frame names a puck carrier who is not on the sheet');
    for (const m of f.marks) if (!isPt(m.from) || !isPt(m.to)) throw new Error('a route is malformed');
  }
  return {
    ...s, title: String(s.title ?? 'Imported scenario'), family: String(s.family ?? 'Own work'), summary: String(s.summary ?? ''), notes: String(s.notes ?? ''),
    principles: Array.isArray(s.principles) ? s.principles.map(String) : [], vulnerabilities: Array.isArray(s.vulnerabilities) ? s.vulnerabilities.map(String) : [],
    questions: Array.isArray(s.questions) ? s.questions.map(String) : [], view: s.view ?? 'full', attackA: s.attackA === -1 ? -1 : 1,
    frames: s.frames.map((f) => ({ ...f, duration: Math.max(0.05, Number(f.duration) || 2), title: String(f.title ?? ''), note: String(f.note ?? '') })),
  };
}
