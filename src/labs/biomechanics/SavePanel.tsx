/** Saving a parameter set with a note (collection `biomech`) and filing it to the transcript. */
import { useState } from 'react';
import { Button, Panel, Tag, fmt } from '../../ui/index.tsx';
import { newId, records, useCollection } from '../../records/store.ts';
import { submitArtefact } from '../../learning/ledger.ts';
import type { Standard } from '../../rink/rulebook.ts';
import type { ModelDef, Params } from './kit.tsx';

export interface BiomechSet {
  id: string;
  kind: 'parameter-set';
  model: string;
  title: string;
  note: string;
  standard: Standard;
  params: Params;
  /** the model's main result for these parameters, as computed when saved */
  summary: string;
  createdAt: string;
  /** when it was filed to the transcript */
  submittedAt?: string;
}

export function SavePanel({ def, params, summary, standard, onLoad }: {
  def: ModelDef; params: Params; summary: string; standard: Standard; onLoad: (s: BiomechSet) => void;
}) {
  const all = useCollection<BiomechSet>('biomech');
  const mine = all.filter((s) => s.kind === 'parameter-set' && s.model === def.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setBusy(true);
    try {
      await records().save<BiomechSet>('biomech', {
        id: newId('bm'), kind: 'parameter-set', model: def.id, title: title.trim() || `${def.title}, ${new Date().toLocaleDateString('en-GB')}`,
        note: note.trim(), standard, params: { ...params }, summary, createdAt: new Date().toISOString(),
      });
      setTitle(''); setNote('');
    } finally { setBusy(false); }
  };
  const submit = async (s: BiomechSet) => {
    await submitArtefact({ collection: 'biomech', id: s.id, label: `${def.title}: ${s.title}`, concepts: [], note: [s.summary, s.note].filter(Boolean).join(' — ') });
    await records().save<BiomechSet>('biomech', { ...s, submittedAt: new Date().toISOString() });
  };

  return (
    <Panel fold title="Laboratory notebook">
      <div className="bm-save">
        <div className="field">
          <label className="label" htmlFor="bm-title">Title of this parameter set</label>
          <input id="bm-title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={`${def.title}: what you varied`} />
        </div>
        <div className="field">
          <label className="label" htmlFor="bm-note">Note: what the model shows, and what you doubt</label>
          <textarea id="bm-note" value={note} onChange={(e) => setNote(e.target.value)} />
        </div>
        <div className="row"><Button onClick={save} disabled={busy}>Save parameter set</Button></div>
        <div className="bm-sets">
          {mine.length === 0 ? <p className="small faint" style={{ margin: 0 }}>No saved sets for this model yet.</p> : mine.map((s) => (
            <div className="bm-set" key={s.id}>
              <div className="spread"><h4>{s.title}</h4>{s.submittedAt ? <Tag tone="open">in transcript</Tag> : null}</div>
              <div className="bm-sum">{s.summary}</div>
              {s.note ? <div className="small">{s.note}</div> : null}
              <div className="row">
                <span className="mono faint">{fmt.date(s.createdAt)} · {s.standard}</span>
                <Button small variant="ghost" onClick={() => onLoad(s)}>Load</Button>
                <Button small variant="ghost" disabled={!!s.submittedAt} onClick={() => submit(s)} title="File this set as a laboratory artefact (self-assessed until an Examiner grades it)">
                  {s.submittedAt ? 'Submitted' : 'Submit to transcript'}
                </Button>
                <Button small variant="quiet" danger onClick={() => records().remove('biomech', s.id)}>Delete</Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Panel>
  );
}
