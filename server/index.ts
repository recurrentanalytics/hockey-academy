/**
 * The Academy's local server: serves the built app and the record API on the LAN,
 * so desktop, phone and the television show one academic record.
 *   node server/index.ts            (after `npm run build`)   or simply   npm start
 */
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { promises as fs, existsSync } from 'node:fs';
import { createApi } from './api.ts';
import { resolveDataDir } from './datadir.ts';

const PORT = Number(process.env.PORT ?? 4780);
const dist = path.resolve(process.cwd(), 'dist');
const dataDir = resolveDataDir();
const api = createApi(dataDir);

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.ico': 'image/x-icon', '.csv': 'text/csv; charset=utf-8', '.map': 'application/json',
};

if (!existsSync(path.join(dist, 'index.html'))) {
  console.error('No build found. Run `npm run build` first (or use `npm start`).');
  process.exit(1);
}

const server = http.createServer(async (req, res) => {
  try {
    if (await api(req, res)) return;
    const url = new URL(req.url ?? '/', 'http://localhost');
    let rel = decodeURIComponent(url.pathname);
    if (rel.endsWith('/')) rel += 'index.html';
    let target = path.join(dist, rel);
    if (!target.startsWith(dist)) { res.writeHead(403).end(); return; }
    let data: Buffer;
    try { data = await fs.readFile(target); }
    catch { target = path.join(dist, 'index.html'); data = await fs.readFile(target); }
    const ext = path.extname(target);
    res.writeHead(200, {
      'content-type': MIME[ext] ?? 'application/octet-stream',
      'cache-control': target.includes(`${path.sep}assets${path.sep}`) ? 'public, max-age=31536000, immutable' : 'no-cache',
    });
    res.end(data);
  } catch (err) {
    res.writeHead(500, { 'content-type': 'text/plain' }).end(String((err as Error).message));
  }
});

server.listen(PORT, '0.0.0.0', () => {
  const lan = Object.values(os.networkInterfaces()).flat()
    .filter((i) => i && i.family === 'IPv4' && !i.internal).map((i) => `http://${i!.address}:${PORT}`);
  console.log('\n  THE HOCKEY ACADEMY — Institute for the Study of Ice Hockey\n');
  console.log(`  This computer   http://localhost:${PORT}`);
  for (const u of lan) console.log(`  On your network ${u}   (phone, tablet, television: add #exhibition for the gallery)`);
  console.log(`\n  Academic records  ${dataDir}\n`);
});
