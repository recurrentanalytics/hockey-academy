import { useRef, useState } from 'react';
import './institute/institute.css';
import { COLLECTIONS, downloadText, records, useCollection, type Archive } from '../records/store.ts';
import { saveSettings, useSettings } from '../app/settings.ts';
import { Button, PageHeader, Segmented, Slider } from '../ui/index.tsx';

function Count({ name }: { name: string }) { return <>{useCollection(name).length}</>; }

export default function RecordsPage() {
  const s = useSettings();
  const kind = records().store.kind;
  const file = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<{ archive: Archive; name: string } | null>(null);
  const [msg, setMsg] = useState('');
  const [target, setTarget] = useState('');
  const [typed, setTyped] = useState('');
  const [name, setName] = useState(s.studentName);

  async function exportAll() {
    const a = await records().exportAll();
    downloadText(`hockey-academy-records-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(a, null, 2));
  }
  async function pick(f: File | undefined) {
    setMsg(''); setPending(null);
    if (!f) return;
    try {
      const a = JSON.parse(await f.text()) as Archive;
      if (a?.format !== 'hockey-academy-records' || typeof a.collections !== 'object') throw new Error('not an Academy archive');
      setPending({ archive: a, name: f.name });
    } catch (e) { setMsg(`This file cannot be imported: ${(e as Error).message}.`); }
  }
  async function doImport(mode: 'merge' | 'replace') {
    if (!pending) return;
    try { await records().importAll(pending.archive, mode); setMsg(`Imported ${pending.name} (${mode}).`); } catch (e) { setMsg(`Import failed: ${(e as Error).message}`); }
    setPending(null); if (file.current) file.current.value = '';
  }
  async function wipe() {
    const docs = [...records().all(target)];
    for (const d of docs) await records().remove(target, d.id);
    setMsg(`Deleted ${docs.length} records from “${target}”.`); setTarget(''); setTyped('');
  }
  const pendingCount = pending ? Object.values(pending.archive.collections).reduce((n, l) => n + (Array.isArray(l) ? l.length : 0), 0) : 0;

  return (
    <div className="page">
      <PageHeader code="RC · Records" title="Records & Settings" lede="Everything the Academy knows about your study is a small file you can read, export and delete." />
      <div className="ins-cols">
        <section className="ins-sec wide">
          <header><h2>Where the records live</h2></header>
          <p className="ins-prose">{kind === 'disk'
            ? 'On disk. The Academy server answers, and each record is a JSON file in its data folder. Every device that opens the Academy from this server sees the same records.'
            : kind === 'browser' ? 'In this browser only. No Academy server answered, so records are kept in this browser’s local storage. They are not shared with other devices and are lost if the browser’s site data is cleared. Export regularly.'
            : 'In memory only. Records will not survive a reload.'}</p>
          <div className="tbl-wrap"><table className="tbl"><thead><tr><th>Collection</th><th className="n">Records</th></tr></thead>
            <tbody>{COLLECTIONS.map((c) => <tr key={c}><td>{c}</td><td className="n"><Count name={c} /></td></tr>)}</tbody></table></div>
          <div className="row" style={{ marginTop: 'var(--s-4)' }}>
            <Button onClick={exportAll}>Export everything</Button>
            <Button variant="ghost" onClick={() => file.current?.click()}>Import from a file…</Button>
            <input ref={file} type="file" accept="application/json,.json" className="sr-only" aria-label="Archive file" onChange={(e) => pick(e.target.files?.[0])} />
          </div>
          {pending ? (
            <div className="ins-notice" style={{ marginTop: 'var(--s-4)' }} role="alertdialog" aria-label="Confirm import">
              <p><strong>{pending.name}</strong>: {pendingCount} records in {Object.keys(pending.archive.collections).length} collections, exported {pending.archive.exportedAt?.slice(0, 10) ?? 'at an unknown date'}.</p>
              <p>Merge keeps what is here and overwrites records with the same id. Replace first empties every collection the file contains.</p>
              <div className="row"><Button small onClick={() => doImport('merge')}>Merge</Button><Button small danger variant="ghost" onClick={() => { if (confirm('Replace the existing records of these collections with the file’s contents?')) doImport('replace'); }}>Replace</Button><Button small variant="quiet" onClick={() => setPending(null)}>Cancel</Button></div>
            </div>
          ) : null}
          {msg ? <p className="small" role="status" style={{ marginTop: 'var(--s-3)' }}>{msg}</p> : null}
        </section>

        <section className="ins-sec narrow">
          <header><h2>Settings</h2></header>
          <div className="stack">
            <div className="field"><label className="label" htmlFor="rc-name">Student name</label>
              <input id="rc-name" type="text" value={name} onChange={(e) => setName(e.target.value)} onBlur={() => saveSettings({ studentName: name.trim() })} placeholder="Shown on the Academy page and the transcript" /></div>
            <div className="field"><span className="label">Theme</span><Segmented label="Theme" value={s.theme} onChange={(theme) => saveSettings({ theme })} options={[{ value: 'system', label: 'System' }, { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} /></div>
            <div className="field"><span className="label">Default rink standard</span><Segmented label="Rink standard" value={s.standard} onChange={(standard) => saveSettings({ standard })} options={[{ value: 'NHL', label: 'NHL' }, { value: 'IIHF', label: 'IIHF' }]} /></div>
            <Slider label="New recall cards per day" value={s.newCardsPerDay} min={0} max={30} step={1} onChange={(v) => saveSettings({ newCardsPerDay: v })} hint="Due reviews always come first; this limits how many unseen cards join them each day." />
          </div>
        </section>

        <section className="ins-sec wide">
          <header><h2>Privacy</h2></header>
          <div className="ins-prose">
            <p>The Academy is local. There are no accounts, no telemetry and no analytics, and the application sends your records nowhere. They exist only where the previous section says they do.</p>
            <p>The AI Faculty is not connected. If you use the copy-and-paste transport in the Faculty Office, you carry the text to an external model yourself and can read exactly what is sent.</p>
          </div>
        </section>

        <section className="ins-sec narrow">
          <header><h2>Danger zone</h2></header>
          <div className="ins-danger stack">
            <p className="small" style={{ margin: 0 }}>Delete every record of one collection. This cannot be undone; export first. Deleting <span className="mono">evidence</span> resets every competency level.</p>
            <div className="field"><label className="label" htmlFor="rc-col">Collection</label>
              <select id="rc-col" value={target} onChange={(e) => { setTarget(e.target.value); setTyped(''); }}><option value="">Choose…</option>{COLLECTIONS.map((c) => <option key={c} value={c}>{c}</option>)}</select></div>
            {target ? <div className="field"><label className="label" htmlFor="rc-typed">Type “{target}” to confirm</label><input id="rc-typed" type="text" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" /></div> : null}
            <div><Button danger variant="ghost" disabled={!target || typed !== target} onClick={wipe}>Delete collection</Button></div>
          </div>
        </section>
      </div>
    </div>
  );
}
