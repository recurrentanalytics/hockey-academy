/**
 * The installed app: registers the service worker generated at build time (scripts/offline-app.ts),
 * checks for a new version on start and whenever the app comes back to the foreground, and tells the UI
 * when one is waiting. The new version is never forced in the middle of a lesson: it is applied when
 * the student presses "Update", or the next time the app is opened from scratch.
 */
import { useSyncExternalStore } from 'react';

type State = { waiting: ServiceWorker | null; offlineReady: boolean };
let state: State = { waiting: null, offlineReady: false };
const listeners = new Set<() => void>();
const set = (s: Partial<State>) => { state = { ...state, ...s }; listeners.forEach((l) => l()); };

export function useAppUpdate(): State {
  return useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => state);
}

/** Apply the waiting version: the worker takes over, and the page reloads once it has. */
export function applyUpdate() {
  if (!state.waiting) return;
  navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
  state.waiting.postMessage('activate-now');
}

export function registerApp() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  if (!(location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) return;
  window.addEventListener('load', async () => {
    try {
      const reg = await navigator.serviceWorker.register('./sw.js', { scope: './' });
      const watch = (w: ServiceWorker | null) => {
        if (!w) return;
        w.addEventListener('statechange', () => {
          if (w.state === 'installed') {
            // a controller already exists: this is an update, not the first install
            if (navigator.serviceWorker.controller) set({ waiting: w }); else set({ offlineReady: true });
          }
        });
      };
      if (reg.waiting && navigator.serviceWorker.controller) set({ waiting: reg.waiting });
      if (navigator.serviceWorker.controller && !reg.waiting) set({ offlineReady: true });
      reg.addEventListener('updatefound', () => watch(reg.installing));
      const check = () => { reg.update().catch(() => { /* offline: try again later */ }); };
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
      setInterval(check, 60 * 60 * 1000);
    } catch { /* the app still works online without offline support */ }
  });
  // ask the browser not to clear this app's records when space runs low (granted readily to installed apps)
  navigator.storage?.persist?.().catch(() => undefined);
}
