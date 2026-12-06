import { useSyncExternalStore } from 'react';

/** True on phone-width screens (the board is then drawn with the long axis vertical). */
export function useNarrow(maxWidth = 700): boolean {
  const q = `(max-width: ${maxWidth}px)`;
  return useSyncExternalStore(
    (fn) => { const m = window.matchMedia(q); m.addEventListener('change', fn); return () => m.removeEventListener('change', fn); },
    () => window.matchMedia(q).matches,
    () => false,
  );
}
