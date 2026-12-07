/**
 * Persistent academic records.
 *
 * The app talks to a `RecordStore`; which one is decided at start-up:
 *   disk     — the local Academy server (JSON files in the data folder; shared by every device on the LAN)
 *   browser  — localStorage fallback when no server answers (static hosting, offline preview)
 *   memory   — tests
 * Collections are plain lists of documents with a string `id`.
 */
import { useSyncExternalStore } from 'react';

export interface Doc { id: string }
export interface Archive {
  format: 'hockey-academy-records';
  version: 1;
  exportedAt: string;
  collections: Record<string, Doc[]>;
}
export interface RecordStore {
  kind: 'disk' | 'browser' | 'memory';
  list(collection: string): Promise<Doc[]>;
  put(collection: string, doc: Doc): Promise<void>;
  remove(collection: string, id: string): Promise<void>;
  exportAll(): Promise<Archive>;
  importAll(archive: Archive, mode: 'merge' | 'replace'): Promise<void>;
}

/** Every collection the Academy writes. Adding one here is all a laboratory needs to do. */
export const COLLECTIONS = [
  'evidence', 'reviews', 'progress', 'scenarios', 'drills', 'notes', 'video-projects',
  'datasets', 'analyses', 'research', 'settings', 'faculty-log', 'biomech', 'goalie', 'games', 'daily', 'follow',
] as const;
export type Collection = (typeof COLLECTIONS)[number];

export class HttpStore implements RecordStore {
  kind = 'disk' as const;
  base: string;
  constructor(base = '') { this.base = base; }
  async list(c: string) { return (await (await fetch(`${this.base}/api/records/${c}`)).json()) as Doc[]; }
  async put(c: string, doc: Doc) {
    const r = await fetch(`${this.base}/api/records/${c}/${encodeURIComponent(doc.id)}`, { method: 'PUT', body: JSON.stringify(doc) });
    if (!r.ok) throw new Error(`could not save ${c}/${doc.id}`);
  }
  async remove(c: string, id: string) { await fetch(`${this.base}/api/records/${c}/${encodeURIComponent(id)}`, { method: 'DELETE' }); }
  async exportAll() { return (await (await fetch(`${this.base}/api/export`)).json()) as Archive; }
  async importAll(archive: Archive, mode: 'merge' | 'replace') {
    const r = await fetch(`${this.base}/api/import`, { method: 'POST', body: JSON.stringify({ archive, mode }) });
    if (!r.ok) throw new Error('import failed');
  }
}

export class MemoryStore implements RecordStore {
  kind: 'memory' | 'browser' = 'memory';
  protected data = new Map<string, Map<string, Doc>>();
  protected col(c: string) { let m = this.data.get(c); if (!m) { m = new Map(); this.data.set(c, m); } return m; }
  async list(c: string) { return [...this.col(c).values()]; }
  async put(c: string, doc: Doc) { this.col(c).set(doc.id, structuredClone(doc)); this.persist(c); }
  async remove(c: string, id: string) { this.col(c).delete(id); this.persist(c); }
  async exportAll(): Promise<Archive> {
    const collections: Record<string, Doc[]> = {};
    for (const [c, m] of this.data) collections[c] = [...m.values()];
    return { format: 'hockey-academy-records', version: 1, exportedAt: new Date().toISOString(), collections };
  }
  async importAll(archive: Archive, mode: 'merge' | 'replace') {
    for (const [c, docs] of Object.entries(archive.collections)) {
      if (mode === 'replace') this.col(c).clear();
      for (const d of docs) if (d && typeof d.id === 'string') this.col(c).set(d.id, d);
      this.persist(c);
    }
  }
  protected persist(_c: string) { /* memory only */ }
}

export class BrowserStore extends MemoryStore {
  constructor() {
    super();
    this.kind = 'browser';
    for (const c of COLLECTIONS) {
      try {
        const raw = localStorage.getItem(`academy:${c}`);
        if (raw) for (const d of JSON.parse(raw) as Doc[]) this.col(c).set(d.id, d);
      } catch { /* ignore a corrupt entry */ }
    }
  }
  protected persist(c: string) {
    try { localStorage.setItem(`academy:${c}`, JSON.stringify([...this.col(c).values()])); } catch { /* quota */ }
  }
}

/* ---------- reactive cache used by the UI ---------- */

type Listener = () => void;

export class Records {
  store: RecordStore;
  private cache = new Map<string, Doc[]>();
  private listeners = new Set<Listener>();
  ready = false;
  constructor(store: RecordStore) { this.store = store; }

  async load(collections: readonly string[] = COLLECTIONS) {
    await Promise.all(collections.map(async (c) => { this.cache.set(c, await this.store.list(c)); }));
    this.ready = true;
    this.emit();
  }
  subscribe = (fn: Listener) => { this.listeners.add(fn); return () => { this.listeners.delete(fn); }; };
  private emit() { for (const fn of this.listeners) fn(); }

  all<T extends Doc>(c: Collection | string): T[] {
    let list = this.cache.get(c);
    if (!list) { list = []; this.cache.set(c, list); }
    return list as T[];
  }
  get<T extends Doc>(c: Collection | string, id: string): T | undefined {
    return this.all<T>(c).find((d) => d.id === id);
  }
  async save<T extends Doc>(c: Collection | string, doc: T): Promise<T> {
    const list = this.all<T>(c);
    const i = list.findIndex((d) => d.id === doc.id);
    const next = i >= 0 ? list.map((d, k) => (k === i ? doc : d)) : [...list, doc];
    this.cache.set(c, next);
    this.emit();
    await this.store.put(c, doc);
    return doc;
  }
  async remove(c: Collection | string, id: string) {
    this.cache.set(c, this.all(c).filter((d) => d.id !== id));
    this.emit();
    await this.store.remove(c, id);
  }
  async exportAll() { return this.store.exportAll(); }
  async importAll(archive: Archive, mode: 'merge' | 'replace') {
    await this.store.importAll(archive, mode);
    this.cache.clear();
    await this.load();
  }
}

/** Decide where records live: the Academy server if it answers, otherwise this browser. */
export async function openRecords(): Promise<Records> {
  let store: RecordStore;
  try {
    const r = await fetch('/api/health', { signal: AbortSignal.timeout(2500) });
    const j = await r.json();
    store = j?.service === 'hockey-academy' ? new HttpStore() : new BrowserStore();
  } catch {
    store = new BrowserStore();
  }
  const records = new Records(store);
  await records.load();
  return records;
}

let current: Records = new Records(new MemoryStore());
export function setRecords(r: Records) { current = r; }
export function records(): Records { return current; }

/** React hook: the live contents of one collection. */
export function useCollection<T extends Doc>(c: Collection | string): T[] {
  const r = current;
  return useSyncExternalStore(r.subscribe, () => r.all<T>(c));
}
export function useRecord<T extends Doc>(c: Collection | string, id: string): T | undefined {
  return useCollection<T>(c).find((d) => d.id === id);
}

export function newId(prefix: string): string {
  const t = Date.now().toString(36);
  const r = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${t}-${r}`;
}

/** Download helper used by exports throughout the labs. */
export function downloadText(filename: string, text: string, mime = 'application/json') {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
