import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { promises as fs } from 'node:fs';
import { createApi } from './api.ts';

let server: http.Server; let base = ''; let dir = '';
beforeAll(async () => {
  dir = await fs.mkdtemp(path.join(os.tmpdir(), 'academy-'));
  const api = createApi(dir);
  server = http.createServer((req, res) => { api(req, res).then((h) => { if (!h) { res.writeHead(404).end(); } }); });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
});
afterAll(async () => { server.close(); await fs.rm(dir, { recursive: true, force: true }); });

const j = (r: Response) => r.json();
const put = (p: string, body: unknown) => fetch(base + p, { method: 'PUT', body: JSON.stringify(body) });

describe('record API', () => {
  it('stores records as readable JSON files and lists them', async () => {
    await put('/api/records/evidence/e1', { score: 0.8 });
    await put('/api/records/evidence/e2', { score: 0.4 });
    const onDisk = JSON.parse(await fs.readFile(path.join(dir, 'evidence', 'e1.json'), 'utf8'));
    expect(onDisk).toEqual({ score: 0.8, id: 'e1' });
    expect(await j(await fetch(base + '/api/records/evidence'))).toHaveLength(2);
    expect((await j(await fetch(base + '/api/records/evidence/e2'))).score).toBe(0.4);
  });
  it('deletes, and answers 404 for missing records', async () => {
    await fetch(base + '/api/records/evidence/e2', { method: 'DELETE' });
    expect((await fetch(base + '/api/records/evidence/e2')).status).toBe(404);
  });
  it('rejects path tricks', async () => {
    expect((await put('/api/records/..%2Fx/a', {})).status).toBe(400);
    expect((await put('/api/records/evidence/..%2F..%2Fa', {})).status).toBe(404);
  });
  it('exports everything and imports it again', async () => {
    const archive = await j(await fetch(base + '/api/export'));
    expect(archive.format).toBe('hockey-academy-records');
    expect(archive.collections.evidence).toHaveLength(1);
    archive.collections.scenarios = [{ id: 's1', title: 'x' }];
    const r = await j(await fetch(base + '/api/import', { method: 'POST', body: JSON.stringify({ archive, mode: 'merge' }) }));
    expect(r.written).toBe(2);
    expect(await j(await fetch(base + '/api/records/scenarios'))).toEqual([{ id: 's1', title: 'x' }]);
  });
});
