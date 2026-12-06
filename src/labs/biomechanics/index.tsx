/**
 * Biomechanics & Physics Laboratory.
 * A set of explicit physical models. Each shows its equations, its assumptions and what it omits;
 * every number it prints is computed from the parameters on the page, never measured.
 */
import { useEffect, useMemo, useState } from 'react';
import { PageHeader, Button, Segmented } from '../../ui/index.tsx';
import { href, useRoute } from '../../app/router.ts';
import { useSettings } from '../../app/settings.ts';
import { getRink } from '../../rink/geometry.ts';
import type { Standard } from '../../rink/rulebook.ts';
import { ruleFact } from '../../content/library.ts';
import { records } from '../../records/store.ts';
import { puckSpec, ruleLength } from './rules.ts';
import { MODELS, modelById } from './models/index.ts';
import { SavePanel, type BiomechSet } from './SavePanel.tsx';
import type { Ctx, Params } from './kit.tsx';
import './biomech.css';

const LAB = 'lab-biomechanics';
const RESERVED = new Set(['model', 'set', 'standard']);

/** Parameter overrides carried in the hash, e.g. `#lab-biomechanics?model=turn&v=8&r=4.5` (only keys the model defines). */
function overrides(defaults: Params, route: Record<string, string>): Params {
  const out: Params = {};
  for (const [k, raw] of Object.entries(route)) {
    if (RESERVED.has(k) || !(k in defaults)) continue;
    if (typeof defaults[k] === 'number') { const v = Number(raw); if (Number.isFinite(v)) out[k] = v; }
    else out[k] = raw;
  }
  return out;
}

export default function Page() {
  const route = useRoute();
  const settings = useSettings();
  const def = modelById(route.params.model);
  const [standardChoice, setStandard] = useState<Standard | null>(null);
  const routeStandard = route.params.standard === 'IIHF' || route.params.standard === 'NHL' ? (route.params.standard as Standard) : null;
  const standard: Standard = standardChoice ?? routeStandard ?? settings.standard;
  const ctx: Ctx = useMemo(() => {
    const rink = getRink(standard);
    return { standard, rink, puck: puckSpec(ruleFact, standard), boards: ruleLength(ruleFact, `${standard.toLowerCase()}.boards.height`, 1.07) };
  }, [standard]);

  // what the student has changed, per model; cleared when a link supplies a new set of overrides
  const [edits, setEdits] = useState<Record<string, Params>>({});
  const routeKey = JSON.stringify(route.params);
  useEffect(() => {
    setEdits((e) => (e[def.id] ? { ...e, [def.id]: {} } : e));
    const id = route.params.set;
    if (id) {
      const s = records().get<BiomechSet>('biomech', id);
      if (s && s.model === def.id) { setEdits((e) => ({ ...e, [def.id]: { ...s.params } })); setStandard(s.standard); }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeKey]);

  const defaults = useMemo(() => def.defaults(ctx), [def, ctx]);
  const p: Params = useMemo(
    () => ({ ...defaults, ...overrides(defaults, route.params), ...(edits[def.id] ?? {}) }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [defaults, routeKey, edits, def.id],
  );
  const set = (patch: Params) => setEdits((e) => ({ ...e, [def.id]: { ...(e[def.id] ?? {}), ...patch } }));
  const changed = Object.keys(edits[def.id] ?? {}).length > 0;
  const View = def.View;

  return (
    <div className="page wide bm">
      <div className="bm-head">
        <PageHeader
          code="L5 · Laboratory" title="Biomechanics & Physics Laboratory"
          lede="Explicit physical models of the puck, the stick and the skater. Each states its equations, its assumptions and what it leaves out. Everything computed here is a model; measurements are quoted separately, from the Library, with their source."
        />
      </div>
      <nav className="bm-nav" aria-label="Models">
        {MODELS.map((m, i) => (
          <a key={m.id} href={href(LAB, { model: m.id })} aria-current={m.id === def.id ? 'page' : undefined}>
            <span className="mono">Model {i + 1}</span>{m.short}
          </a>
        ))}
      </nav>
      <div className="bm-bar">
        <div>
          <h2>{def.title}</h2>
          <p className="bm-q">{def.question}</p>
        </div>
        <div className="row">
          <Segmented label="Rulebook" value={standard} onChange={(v) => setStandard(v)} options={[{ value: 'NHL', label: 'NHL', title: 'Rule quantities from the NHL rulebook' }, { value: 'IIHF', label: 'IIHF', title: 'Rule quantities from the IIHF rulebook' }]} />
          <Button variant="ghost" small disabled={!changed} onClick={() => setEdits((e) => ({ ...e, [def.id]: {} }))}>Reset parameters</Button>
        </div>
      </div>
      <View key={def.id} p={p} set={set} ctx={ctx} />
      <div className="bm-lab" style={{ marginTop: 'var(--s-5)' }}>
        <div style={{ gridArea: 'figs' }}>
          <SavePanel
            def={def} params={p} standard={standard} summary={def.summary(p, ctx)}
            onLoad={(s) => { setStandard(s.standard); setEdits((e) => ({ ...e, [def.id]: { ...s.params } })); window.scrollTo({ top: 0 }); }}
          />
        </div>
      </div>
    </div>
  );
}
