/**
 * Situation categories and their outcome vocabularies.
 *
 * The default set is a working vocabulary for manual observation, not a standard: every label, code and outcome
 * can be edited per project. Each category carries a tone (colour), a shape and a short letter code, so that
 * colour is never the only cue on the timeline or the rink plot.
 */
import type { Marker } from './project.ts';

export const TONES = ['blue', 'red', 'good', 'warn', 'ink', 'slate'] as const;
export type Tone = (typeof TONES)[number];
export const SHAPES = ['circle', 'square', 'triangle', 'diamond'] as const;
export type Shape = (typeof SHAPES)[number];
export const ENTRY_TYPES = ['carried', 'dumped', 'passed'] as const;
export type EntryType = (typeof ENTRY_TYPES)[number];

export interface Category {
  id: string;
  label: string;
  /** one to three letters shown on ticks and plots */
  code: string;
  tone: Tone;
  shape: Shape;
  outcomes: string[];
  /** set when the category is a kind of zone entry, so entries can be summarised by type */
  entry?: EntryType;
}

const ENTRY_OUTCOMES = ['controlled', 'uncontrolled', 'failed'];

export const DEFAULT_CATEGORIES: readonly Category[] = [
  { id: 'entry-carried', label: 'Zone entry — carried', code: 'EC', tone: 'blue', shape: 'circle', outcomes: ENTRY_OUTCOMES, entry: 'carried' },
  { id: 'entry-dumped', label: 'Zone entry — dumped', code: 'ED', tone: 'blue', shape: 'square', outcomes: ENTRY_OUTCOMES, entry: 'dumped' },
  { id: 'entry-passed', label: 'Zone entry — passed', code: 'EP', tone: 'blue', shape: 'triangle', outcomes: ENTRY_OUTCOMES, entry: 'passed' },
  { id: 'zone-exit', label: 'Zone exit', code: 'X', tone: 'good', shape: 'circle', outcomes: ['controlled', 'uncontrolled', 'failed'] },
  { id: 'breakout', label: 'Breakout', code: 'B', tone: 'good', shape: 'square', outcomes: ['clean', 'under pressure', 'failed'] },
  { id: 'forecheck', label: 'Forecheck', code: 'F', tone: 'warn', shape: 'triangle', outcomes: ['puck recovered', 'pressure only', 'beaten'] },
  { id: 'nz-regroup', label: 'Neutral-zone regroup', code: 'R', tone: 'ink', shape: 'diamond', outcomes: ['possession kept', 'possession lost'] },
  { id: 'shot-attempt', label: 'Shot attempt', code: 'S', tone: 'red', shape: 'circle', outcomes: ['on goal', 'blocked', 'missed', 'goal'] },
  { id: 'scoring-chance', label: 'Scoring chance', code: 'C', tone: 'red', shape: 'diamond', outcomes: ['goal', 'saved', 'missed', 'blocked'] },
  { id: 'turnover', label: 'Turnover', code: 'T', tone: 'warn', shape: 'square', outcomes: ['forced', 'unforced'] },
  { id: 'face-off', label: 'Face-off', code: 'FO', tone: 'ink', shape: 'circle', outcomes: ['won', 'lost', 'neutral'] },
  { id: 'special-teams', label: 'Penalty / special teams', code: 'P', tone: 'slate', shape: 'square', outcomes: ['penalty taken', 'penalty drawn', 'power play', 'penalty kill'] },
  { id: 'goaltender', label: 'Goaltender play', code: 'G', tone: 'slate', shape: 'triangle', outcomes: ['save — held', 'save — rebound', 'goal against', 'puck play'] },
  { id: 'other', label: 'Other', code: 'O', tone: 'slate', shape: 'diamond', outcomes: [] },
];

/** Working definitions offered with the default entry outcomes. Conventions of this studio, editable, not rules. */
export const ENTRY_OUTCOME_NOTE =
  'Working definitions (yours to change): controlled — the attacking team has possession after the puck crosses the blue line; ' +
  'uncontrolled — the puck is in the zone but possession is contested or lost; failed — the puck does not get in, or is turned over at the line.';

export function defaultCategories(): Category[] {
  return DEFAULT_CATEGORIES.map((c) => ({ ...c, outcomes: [...c.outcomes] }));
}

/** The category with this id, or a neutral stand-in if the project no longer has it. */
export function categoryOf(categories: readonly Category[], id: string): Category {
  return categories.find((c) => c.id === id) ?? { id, label: `Unknown category (${id})`, code: '?', tone: 'slate', shape: 'diamond', outcomes: [] };
}

/** "controlled, uncontrolled; failed" → unique trimmed outcomes, in order. */
export function parseList(text: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of text.split(/[,;\n]/)) {
    const v = part.trim().replace(/\s+/g, ' ');
    const key = v.toLowerCase();
    if (v && !seen.has(key)) { seen.add(key); out.push(v); }
  }
  return out;
}

function slug(text: string): string {
  return text.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32) || 'category';
}

/** A code of up to three capitals from a label, unique among the existing codes. */
export function suggestCode(categories: readonly Category[], label: string): string {
  const words = label.toUpperCase().replace(/[^A-Z0-9 ]+/g, ' ').split(' ').filter(Boolean);
  const taken = new Set(categories.map((c) => c.code.toUpperCase()));
  const candidates = [
    words.map((w) => w[0]).join('').slice(0, 2),
    (words[0] ?? '').slice(0, 2),
    (words[0] ?? '').slice(0, 3),
  ].filter(Boolean);
  for (const c of candidates) if (!taken.has(c)) return c;
  const base = (candidates[0] ?? 'N').slice(0, 2);
  for (let i = 2; i < 100; i++) if (!taken.has(`${base}${i}`)) return `${base}${i}`;
  return base;
}

function cleanCode(code: string): string {
  return code.trim().toUpperCase().replace(/[^A-Z0-9?]/g, '').slice(0, 3);
}

export function addCategory(categories: readonly Category[], input: { label: string; code?: string; tone?: Tone; shape?: Shape; outcomes?: string[]; entry?: EntryType }): Category[] {
  const label = input.label.trim() || 'New category';
  let id = slug(label);
  const ids = new Set(categories.map((c) => c.id));
  for (let i = 2; ids.has(id); i++) id = `${slug(label)}-${i}`;
  const cat: Category = {
    id, label,
    code: cleanCode(input.code ?? '') || suggestCode(categories, label),
    tone: input.tone ?? 'ink',
    shape: input.shape ?? 'circle',
    outcomes: parseList((input.outcomes ?? []).join(',')),
    ...(input.entry ? { entry: input.entry } : {}),
  };
  return [...categories, cat];
}

export function updateCategory(categories: readonly Category[], id: string, patch: Partial<Omit<Category, 'id'>>): Category[] {
  return categories.map((c) => {
    if (c.id !== id) return c;
    const next: Category = { ...c, ...patch, id: c.id };
    next.label = next.label.trim() ? next.label : c.label;
    next.code = cleanCode(next.code) || c.code;
    next.outcomes = parseList(next.outcomes.join(','));
    if (!next.entry) delete next.entry;
    return next;
  });
}

/** A category that still has markers cannot be removed; neither can the last one. */
export function removeCategory(categories: readonly Category[], id: string, markers: readonly Marker[]): { ok: true; categories: Category[] } | { ok: false; error: string } {
  const used = markers.filter((m) => m.category === id).length;
  if (used > 0) return { ok: false, error: `${used} marker${used === 1 ? '' : 's'} still use this category. Re-categorise or delete them first.` };
  if (categories.length <= 1) return { ok: false, error: 'A project needs at least one category.' };
  return { ok: true, categories: categories.filter((c) => c.id !== id) };
}
