import { defineConfig } from 'vitest/config';
import type { Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { createApi } from './server/api.ts';
import { resolveDataDir } from './server/datadir.ts';
import { offlineApp } from './scripts/offline-app.ts';

/** In development the record API runs inside the Vite server, so `npm run dev` is one process too. */
function academyApi(): Plugin {
  return {
    name: 'academy-api',
    configureServer(server) {
      const api = createApi(resolveDataDir());
      server.middlewares.use((req, res, next) => {
        api(req, res).then((handled) => { if (!handled) next(); }).catch(next);
      });
    },
  };
}

export default defineConfig({
  // relative paths, so the built app runs from any folder of any static host, and installed on a phone
  base: './',
  plugins: [react(), academyApi(), offlineApp()],
  build: { target: 'es2022', chunkSizeWarningLimit: 900 },
  server: { port: 4780, strictPort: false },
  test: { environment: 'node', include: ['src/**/*.test.ts', 'server/**/*.test.ts', 'src/**/*.test.tsx'] },
});
