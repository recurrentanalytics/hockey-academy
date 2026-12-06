/**
 * Record API of the Academy. Deliberately tiny: collections of JSON documents,
 * one human-readable file per record, in a data folder outside the app code.
 *
 *   GET    /api/health
 *   GET    /api/records/:collection            -> Record[]
 *   GET    /api/records/:collection/:id        -> Record | 404
 *   PUT    /api/records/:collection/:id        -> stored Record
 *   DELETE /api/records/:collection/:id
 *   GET    /api/export                         -> archive of everything
 *   POST   /api/import   { archive, mode: 'merge' | 'replace' }
 */
import { promises as fs } from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';

const NAME = /^[a-z][a-z0-9-]{0,40}$/;
const ID = /^[A-Za-z0-9][A-Za-z0-9._-]{0,120}$/;
const MAX_BODY = 25 * 1024 * 1024;

export interface Archive {
  format: 'hockey-academy-records';
  version: 1;
  exportedAt: string;
  collections: Record<string, unknown[]>;
}

function send(res: ServerResponse, status: number, body: unknown) {
  const text = JSON.stringify(body);
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(text);
}

async function readBody(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += (chunk as Buffer).length;
    if (size > MAX_BODY) throw Object.assign(new Error('body too large'), { status: 413 });
    chunks.push(chunk as Buffer);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw Object.assign(new Error('invalid JSON'), { status: 400 });
  }
}

export function createApi(dataDir: string) {
  const colDir = (c: string) => path.join(dataDir, c);
  const file = (c: string, id: string) => path.join(colDir(c), `${id}.json`);

  async function list(c: string): Promise<unknown[]> {
    let names: string[];
    try { names = await fs.readdir(colDir(c)); } catch { return []; }
    const out: unknown[] = [];
    for (const n of names.filter((n) => n.endsWith('.json')).sort()) {
      try { out.push(JSON.parse(await fs.readFile(path.join(colDir(c), n), 'utf8'))); } catch { /* skip unreadable file */ }
    }
    return out;
  }
  async function put(c: string, id: string, doc: unknown) {
    await fs.mkdir(colDir(c), { recursive: true });
    const tmp = file(c, id) + `.${process.pid}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(doc, null, 2) + '\n', 'utf8');
    await fs.rename(tmp, file(c, id)); // atomic on the same volume
  }
  async function collections(): Promise<string[]> {
    try {
      const entries = await fs.readdir(dataDir, { withFileTypes: true });
      return entries.filter((e) => e.isDirectory() && NAME.test(e.name)).map((e) => e.name).sort();
    } catch { return []; }
  }
  async function exportAll(): Promise<Archive> {
    const out: Archive = { format: 'hockey-academy-records', version: 1, exportedAt: new Date().toISOString(), collections: {} };
    for (const c of await collections()) out.collections[c] = await list(c);
    return out;
  }

  return async function handle(req: IncomingMessage, res: ServerResponse): Promise<boolean> {
    const url = new URL(req.url ?? '/', 'http://localhost');
    if (!url.pathname.startsWith('/api/')) return false;
    const parts = url.pathname.slice(5).split('/').filter(Boolean).map(decodeURIComponent);
    const method = req.method ?? 'GET';
    try {
      if (parts[0] === 'health' && method === 'GET') {
        send(res, 200, { ok: true, service: 'hockey-academy', storage: 'disk', collections: await collections() });
        return true;
      }
      if (parts[0] === 'export' && method === 'GET') {
        send(res, 200, await exportAll());
        return true;
      }
      if (parts[0] === 'import' && method === 'POST') {
        const body = (await readBody(req)) as { archive?: Archive; mode?: string };
        const archive = body.archive;
        if (!archive || archive.format !== 'hockey-academy-records' || typeof archive.collections !== 'object') {
          send(res, 400, { error: 'not a Hockey Academy archive' });
          return true;
        }
        let written = 0;
        for (const [c, docs] of Object.entries(archive.collections)) {
          if (!NAME.test(c) || !Array.isArray(docs)) continue;
          if (body.mode === 'replace') await fs.rm(colDir(c), { recursive: true, force: true });
          for (const doc of docs) {
            const id = (doc as { id?: unknown })?.id;
            if (typeof id === 'string' && ID.test(id)) { await put(c, id, doc); written++; }
          }
        }
        send(res, 200, { ok: true, written });
        return true;
      }
      if (parts[0] === 'records' && parts[1]) {
        const c = parts[1];
        if (!NAME.test(c)) { send(res, 400, { error: 'bad collection name' }); return true; }
        if (parts.length === 2 && method === 'GET') { send(res, 200, await list(c)); return true; }
        const id = parts[2];
        if (parts.length === 3 && ID.test(id)) {
          if (method === 'GET') {
            try { send(res, 200, JSON.parse(await fs.readFile(file(c, id), 'utf8'))); }
            catch { send(res, 404, { error: 'not found' }); }
            return true;
          }
          if (method === 'PUT') {
            const doc = (await readBody(req)) as Record<string, unknown>;
            if (!doc || typeof doc !== 'object' || Array.isArray(doc)) { send(res, 400, { error: 'record must be an object' }); return true; }
            const stored = { ...doc, id };
            await put(c, id, stored);
            send(res, 200, stored);
            return true;
          }
          if (method === 'DELETE') {
            await fs.rm(file(c, id), { force: true });
            send(res, 200, { ok: true });
            return true;
          }
        }
      }
      send(res, 404, { error: 'unknown endpoint' });
    } catch (err) {
      const status = (err as { status?: number }).status ?? 500;
      send(res, status, { error: (err as Error).message });
    }
    return true;
  };
}
