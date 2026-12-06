import { records, useCollection } from '../records/store.ts';
import type { Standard } from '../rink/rulebook.ts';

export interface Settings {
  id: 'settings';
  theme: 'system' | 'light' | 'dark';
  standard: Standard;
  newCardsPerDay: number;
  studentName: string;
}
export const DEFAULT_SETTINGS: Settings = { id: 'settings', theme: 'system', standard: 'NHL', newCardsPerDay: 10, studentName: '' };

export function useSettings(): Settings {
  const all = useCollection<Settings>('settings');
  return { ...DEFAULT_SETTINGS, ...(all.find((s) => s.id === 'settings') ?? {}) };
}
export function saveSettings(patch: Partial<Settings>) {
  const cur = { ...DEFAULT_SETTINGS, ...(records().get<Settings>('settings', 'settings') ?? {}) };
  return records().save<Settings>('settings', { ...cur, ...patch, id: 'settings' });
}
export function applyTheme(theme: Settings['theme']) {
  const root = document.documentElement;
  if (theme === 'system') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', theme);
}
/** The theme actually on screen (resolving "system"). */
export function effectiveTheme(): 'light' | 'dark' {
  const t = document.documentElement.getAttribute('data-theme');
  if (t === 'light' || t === 'dark') return t;
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}
