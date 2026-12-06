/**
 * Build step that makes the Academy an installable, offline app.
 *
 * After the bundle is written, it lists every file in `dist`, derives a version from their contents
 * and writes `dist/sw.js`: a service worker that keeps all of them on the device, serves them without
 * a network, and replaces them as a whole when a new version is published. Nothing else is cached:
 * requests to the record API and to other hosts always go to the network.
 */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import type { Plugin } from 'vite';

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

/** The service worker, with the file list and version filled in. Kept small and dependency-free. */
export function serviceWorker(version: string, files: string[]): string {
  return `/* The Hockey Academy — offline app. Generated at build time; do not edit. */
const VERSION = ${JSON.stringify(version)};
const CACHE = 'academy-' + VERSION;
const FILES = ${JSON.stringify(files)};

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('academy-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('message', (e) => {
  if (e.data === 'activate-now') self.skipWaiting();
  if (e.data === 'version' && e.source) e.source.postMessage({ version: VERSION });
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  const scope = new URL(self.registration.scope);
  let path = url.pathname.startsWith(scope.pathname) ? url.pathname.slice(scope.pathname.length) : null;
  if (path === null) return;
  if (path === '') path = 'index.html';
  if (!FILES.includes(path)) return;
  e.respondWith(caches.open(CACHE).then((c) => c.match(path).then((hit) => hit || fetch(e.request))));
});
`;
}

export function offlineApp(): Plugin {
  let outDir = 'dist';
  return {
    name: 'academy-offline-app',
    apply: 'build',
    configResolved(c) { outDir = c.build.outDir; },
    closeBundle() {
      const files = walk(outDir).map((p) => relative(outDir, p).split(sep).join('/')).filter((f) => f !== 'sw.js').sort();
      const h = createHash('sha256');
      for (const f of files) { h.update(f); h.update(readFileSync(join(outDir, f))); }
      const version = h.digest('hex').slice(0, 12);
      writeFileSync(join(outDir, 'sw.js'), serviceWorker(version, files));
      writeFileSync(join(outDir, 'version.json'), JSON.stringify({ version, built: new Date().toISOString() }) + '\n');
    },
  };
}
