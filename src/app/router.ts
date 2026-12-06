/** Flat hash routes: `#lab-tactics`, `#lecture?lesson=rules-01`. No server-side routing needed. */
import { useSyncExternalStore } from 'react';

export interface Route { name: string; params: Record<string, string> }

export function parseHash(hash: string): Route {
  const raw = hash.replace(/^#\/?/, '');
  const [name, query = ''] = raw.split('?');
  const params: Record<string, string> = {};
  for (const [k, v] of new URLSearchParams(query)) params[k] = v;
  return { name: name || 'academy', params };
}

export function href(name: string, params: Record<string, string | number | undefined> = {}): string {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== '') q.set(k, String(v));
  const s = q.toString();
  return `#${name}${s ? `?${s}` : ''}`;
}

export function navigate(name: string, params: Record<string, string | number | undefined> = {}, replace = false) {
  const h = href(name, params);
  if (replace) history.replaceState(null, '', h); else location.hash = h;
  if (replace) window.dispatchEvent(new HashChangeEvent('hashchange'));
}

let cached: Route = typeof location === 'undefined' ? { name: 'academy', params: {} } : parseHash(location.hash);
let cachedHash = typeof location === 'undefined' ? '' : location.hash;
function snapshot(): Route {
  if (location.hash !== cachedHash) { cachedHash = location.hash; cached = parseHash(cachedHash); }
  return cached;
}
function subscribe(fn: () => void) {
  window.addEventListener('hashchange', fn);
  return () => window.removeEventListener('hashchange', fn);
}
export function useRoute(): Route {
  return useSyncExternalStore(subscribe, snapshot);
}
