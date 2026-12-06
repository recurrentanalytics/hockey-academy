import { useEffect, useMemo, useRef, useState } from 'react';
import './institute/institute.css';
import { CONCEPTS, concept as conceptById, course as courseById, incoming, lessonsForConcept, tasksForConcept } from '../content/index.ts';
import { DEPARTMENTS } from '../content/institution.ts';
import { RELATION_LABEL, type Concept, type DepartmentId } from '../content/schema.ts';
import { reference, ruleFact, ruleCite, shortCite } from '../content/library.ts';
import { destination } from '../app/destinations.ts';
import { href, navigate, useRoute } from '../app/router.ts';
import { useLedger } from '../learning/ledger.ts';
import { competencyFor, competencyMap } from '../learning/competency.ts';
import { FORMAT_LABEL, graderLabel, LEVEL_LABEL, type ExamFormat, type Level } from '../learning/types.ts';
import { Empty, EvidenceChip, LevelMeter, PageHeader, Segmented, Select, fmt } from '../ui/index.tsx';
import { Inline } from './institute/Inline.tsx';
import { plainText } from './institute/inlineTokens.ts';
import { countBy } from './institute/audit.ts';
import { borderPoint, layout, neighbourhood, overview } from './institute/graph.ts';

const go = (id: string) => navigate('atlas', { concept: id });
const short = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

function Graph({ id, depth }: { id: string; depth: 1 | 2 }) {
  const nb = useMemo(() => neighbourhood(CONCEPTS, id, depth), [id, depth]);
  const L = useMemo(() => layout(nb, { vGap: 88, rowGap: 20 }), [nb]);
  const at = new Map(L.nodes.map((n) => [n.id, n]));
  const centre = conceptById(id)!;
  const box = useRef<HTMLDivElement>(null);
  const placed: { x: number; y: number; w: number }[] = [];
  // on a narrow screen the drawing scrolls sideways: start with the chosen concept in the middle
  useEffect(() => { const el = box.current; if (el) el.scrollLeft = (-L.x0 / L.width) * el.scrollWidth - el.clientWidth / 2; }, [L]);
  return (
    <div className="ins-graph" ref={box}>
      <svg viewBox={`${L.x0} ${L.y0} ${L.width} ${L.height}`} width={L.width} height={L.height} style={{ maxWidth: depth === 1 ? '100%' : undefined, minWidth: Math.min(L.width, 560) }} role="img"
        aria-label={`Relations of ${centre.name}: ${nb.edges.map((e) => `${conceptById(e.from)?.name} ${RELATION_LABEL[e.type][0]} ${conceptById(e.to)?.name}`).join('; ') || 'none'}`}>
        <defs><marker id="ins-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L8,4 L0,8 z" className="arrow" /></marker></defs>
        {nb.edges.map((e, i) => {
          const a = at.get(e.from), b = at.get(e.to);
          if (!a || !b) return null;
          // edges between the same two concepts run side by side, each with its own label
          const key = [e.from, e.to].sort().join('|');
          const group = nb.edges.filter((x) => [x.from, x.to].sort().join('|') === key);
          const shift = (group.indexOf(e) - (group.length - 1) / 2) * 17;
          const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
          const flip = e.from < e.to ? 1 : -1; // the same perpendicular whichever way the edge points
          const ox = (-(b.y - a.y) / len) * shift * flip, oy = ((b.x - a.x) / len) * shift * flip;
          const p0 = borderPoint(a, b, L.w, L.h), q0 = borderPoint(b, a, L.w + 4, L.h + 4);
          const p = { x: p0.x + ox, y: p0.y + oy }, q = { x: q0.x + ox, y: q0.y + oy };
          const outer = a.depth === 2 || b.depth === 2;
          const far = a.depth > b.depth ? a : b; // labels start near the outer node, where the edges of a fan are apart
          const label = RELATION_LABEL[e.type][0];
          const lw = label.length * 5.8 + 6;
          // slide along the edge to the first place clear of the labels already drawn
          let lx = 0, ly = 0;
          const sideways = Math.abs(q.y - p.y) < Math.abs(q.x - p.x) * 0.3; // a short edge to a side column: only the middle has room
          for (const s of sideways ? [0.5, 0.4, 0.6] : [0.72, 0.6, 0.84, 0.5, 0.4, 0.3, 0.92]) {
            const t = far === b ? s : 1 - s;
            lx = p.x + (q.x - p.x) * t; ly = p.y + (q.y - p.y) * t;
            if (!placed.some((r) => Math.abs(r.x - lx) < (r.w + lw) / 2 + 2 && Math.abs(r.y - ly) < 16)) break;
          }
          placed.push({ x: lx, y: ly, w: lw });
          return (
            <g key={i}>
              <line className={`edge ${outer ? 'd2' : ''}`} data-type={e.type} x1={p.x} y1={p.y} x2={q.x} y2={q.y} markerEnd="url(#ins-arrow)" />
              <g className="elabel"><rect x={lx - label.length * 2.9 - 3} y={ly - 7} width={label.length * 5.8 + 6} height={14} /><text x={lx} y={ly + 3} textAnchor="middle">{label}</text></g>
            </g>
          );
        })}
        {L.nodes.map((n) => {
          const c = conceptById(n.id)!;
          return (
            <a key={n.id} href={href('atlas', { concept: n.id })} className={`node ${n.depth === 0 ? 'c' : n.depth === 2 ? 'd2' : ''}`} aria-label={c.name}>
              <title>{plainText(c.definition, (x) => conceptById(x)?.name)}</title>
              <rect x={n.x - L.w / 2} y={n.y - L.h / 2} width={L.w} height={L.h} rx={2} />
              <text x={n.x} y={n.y + 4} textAnchor="middle">{short(c.name, 22)}</text>
            </a>
          );
        })}
      </svg>
      {nb.hidden ? <p className="small faint" style={{ padding: '0 12px 8px', margin: 0 }}>{nb.hidden} further {nb.hidden === 1 ? 'relation is' : 'relations are'} not drawn; all relations are listed in the concept panel.</p> : null}
    </div>
  );
}

function Overview({ selected }: { selected?: string }) {
  const o = useMemo(() => overview(CONCEPTS, DEPARTMENTS.map((d) => d.id)), []);
  const at = new Map(o.nodes.map((n) => [n.id, n]));
  return (
    <div className="ins-graph">
      <svg className="ov" viewBox={`0 0 ${o.width} ${o.height}`} width={o.width} height={o.height} role="img" aria-label={`The whole Atlas: ${o.nodes.length} concepts in ${o.cols.length} department columns, ${o.edges.length} relations`}>
        {o.edges.map((e, i) => {
          const a = at.get(e.from)!, b = at.get(e.to)!;
          const sel = e.from === selected || e.to === selected;
          const same = a.x === b.x;
          const d = same ? `M${a.x},${a.y} C${a.x - 14 - Math.abs(a.y - b.y) / 14},${a.y} ${b.x - 14 - Math.abs(a.y - b.y) / 14},${b.y} ${b.x},${b.y}`
            : `M${a.x},${a.y} C${(a.x + b.x) / 2},${a.y} ${(a.x + b.x) / 2},${b.y} ${b.x},${b.y}`;
          return <path key={i} d={d} className={sel ? 'sel' : ''}><title>{`${conceptById(e.from)?.name} ${RELATION_LABEL[e.type][0]} ${conceptById(e.to)?.name}`}</title></path>;
        })}
        {o.cols.map((d, i) => <text key={d} className="h" x={i * o.colW + 8} y={16}>{DEPARTMENTS.find((x) => x.id === d)!.name}</text>)}
        {o.nodes.map((n) => (
          <a key={n.id} href={href('atlas', { concept: n.id })}>
            <circle cx={n.x} cy={n.y} r={2.6} className={n.id === selected ? 'sel' : ''} />
            <text x={n.x + 8} y={n.y + 4} className={n.id === selected ? 'sel' : ''}>{short(n.name, 26)}</text>
          </a>
        ))}
      </svg>
    </div>
  );
}

function ConceptPanel({ c }: { c: Concept }) {
  const ledger = useLedger();
  const comp = competencyFor(c.id, ledger);
  const lessons = lessonsForConcept(c.id), tasks = tasksForConcept(c.id);
  const formats = countBy(tasks, (t) => t.format);
  const labs = [...new Set(lessons.flatMap((l) => l.blocks.flatMap((b) => (b.type === 'lab' ? [b.lab] : []))))];
  const inc = incoming(c.id);
  const basis = (Object.entries(comp.basis) as [string, string[]][]).map(([lvl, ids]) => ({ lvl: Number(lvl) as Level, ev: ids.map((id) => ledger.find((e) => e.id === id)).filter((e) => !!e) }));
  return (
    <article className="ins-concept">
      <div className="kicker">{DEPARTMENTS.find((d) => d.id === c.department)?.name}</div>
      <h2>{c.name}</h2>
      {c.de ? <p className="muted" style={{ margin: '4px 0 0' }}>German: <i lang="de">{c.de}</i>{c.deCoined ? ' (the Academy’s rendering; no established term known)' : null}</p> : null}
      <p className="def"><Inline text={c.definition} /></p>
      <div className="row"><EvidenceChip cls={c.cls} />
        {(c.rules ?? []).map((id) => { const f = ruleFact(id); return f ? <a key={id} className="small" href={href('library', { tab: 'rules', q: id })}>{ruleCite(f)}</a> : null; })}
        {(c.sources ?? []).map((id) => { const r = reference(id); return r ? <a key={id} className="small" href={href('library', { tab: 'sources', ref: id })}>{shortCite(r)}</a> : null; })}
      </div>

      <h4>Relations</h4>
      {c.relations.length + inc.length ? (
        <ul>
          {c.relations.map((r, i) => <li key={`o${i}`}><span className="ins-rel">{RELATION_LABEL[r.type][0]}</span> <a href={href('atlas', { concept: r.to })}>{conceptById(r.to)?.name ?? r.to}</a></li>)}
          {inc.map((r, i) => <li key={`i${i}`}><span className="ins-rel">{RELATION_LABEL[r.type][1]}</span> <a href={href('atlas', { concept: r.from.id })}>{r.from.name}</a></li>)}
        </ul>
      ) : <p className="small faint">No relation recorded.</p>}

      <h4>Taught in</h4>
      {lessons.length ? <ul>{lessons.map((l) => <li key={l.id}><a href={href('lecture', { lesson: l.id })}>{l.title}</a> <span className="faint small">· {courseById(l.courseId)?.code}</span></li>)}</ul> : <p className="small faint">No published lesson teaches this concept yet.</p>}
      {labs.length ? <p className="small" style={{ marginTop: 6 }}>Laboratories: {labs.map((id, i) => <span key={id}>{i ? ', ' : ''}<a href={href(id)}>{destination(id)?.label ?? id}</a></span>)}</p> : null}

      <h4>Tested by</h4>
      {tasks.length ? (
        <p className="small">{(Object.keys(formats) as ExamFormat[]).map((f) => `${formats[f]} × ${FORMAT_LABEL[f].toLowerCase()}`).join(', ')}. <a href={href('examinations', { task: (tasks.find((t) => t.kind === 'open') ?? tasks[0]).id })}>Examination Office</a></p>
      ) : <p className="small faint">No task tests this concept yet.</p>}

      <h4>Your competency</h4>
      <p style={{ margin: 0 }}><LevelMeter level={comp.level} self={comp.selfAssessed} /> &nbsp;<strong>{LEVEL_LABEL[comp.level]}</strong>{comp.selfAssessed ? <span className="faint small"> · rests on self-assessed work</span> : null}</p>
      {basis.length ? <ul className="small" style={{ marginTop: 6 }}>{basis.map(({ lvl, ev }) => <li key={lvl}>Level {lvl}: {ev.length} {ev[0]?.kind === 'recall' ? 'recall items' : ev[0]?.kind ?? 'items'} · {ev[0] ? graderLabel(ev[0]) : ''}{ev.length ? ` · ${fmt.date(ev[ev.length - 1]!.date)}` : ''}</li>)}</ul> : null}
      <p className="small muted" style={{ marginTop: 6 }}>Recall: {comp.recall.items} answered{comp.recall.accuracy !== null ? `, recent accuracy ${fmt.pct(comp.recall.accuracy)}` : ''}. <strong>Next:</strong> {comp.next}</p>
      <a className="small" href={href('transcript', { concept: c.id })}>Evidence on the transcript</a>
    </article>
  );
}

export default function Atlas() {
  const { params } = useRoute();
  const ledger = useLedger();
  const [dept, setDept] = useState<DepartmentId | ''>('');
  const [level, setLevel] = useState('');
  const [depth, setDepth] = useState<'1' | '2'>('1');
  const [view, setView] = useState<'near' | 'whole'>('near');
  const q = params.q ?? '';
  const selected = params.concept ? conceptById(params.concept) : undefined;
  const comps = useMemo(() => competencyMap(CONCEPTS.map((c) => c.id), ledger), [ledger]);
  const list = useMemo(() => {
    const w = q.toLowerCase().trim();
    return CONCEPTS.filter((c) => (!dept || c.department === dept) && (level === '' || comps.get(c.id)!.level === Number(level))
      && (!w || `${c.name} ${c.de ?? ''} ${c.id} ${c.definition}`.toLowerCase().includes(w)));
  }, [q, dept, level, comps]);
  const depts = DEPARTMENTS.filter((d) => CONCEPTS.some((c) => c.department === d.id));

  if (!CONCEPTS.length) return <div className="page"><PageHeader code="02 · Atlas" title="Atlas" /><Empty title="The Atlas is empty">No concept has been published yet. Concepts appear here as courses open.</Empty></div>;
  return (
    <div className="page wide">
      <PageHeader code="02 · Atlas" title="Atlas" lede={<>{CONCEPTS.length} concepts and the typed relations between them. Each concept carries its definition, the class of knowledge it is, and your competency as the evidence shows it.</>} />
      <div className="ins-atlas">
        <aside className="ins-index" aria-label="Concepts">
          <div className="field"><label className="label" htmlFor="atlas-q">Search</label>
            <input id="atlas-q" type="search" value={q} placeholder="Name, German term, definition" onChange={(e) => navigate('atlas', { concept: params.concept, q: e.target.value }, true)} /></div>
          <div className="row" style={{ flexWrap: 'nowrap' }}>
            <Select label="Department" value={dept} onChange={setDept} options={[{ value: '', label: 'All' }, ...depts.map((d) => ({ value: d.id, label: d.prefix }))]} />
            <Select label="Level" value={level} onChange={setLevel} options={[{ value: '', label: 'Any' }, ...[0, 1, 2, 3, 4, 5].map((l) => ({ value: String(l), label: `Level ${l}` }))]} />
          </div>
          <ul>
            {list.map((c) => { const k = comps.get(c.id)!; return (
              <li key={c.id}><a href={href('atlas', { concept: c.id, q })} aria-current={c.id === selected?.id ? 'true' : undefined}><span>{c.name}</span><LevelMeter level={k.level} self={k.selfAssessed} showNumber={false} /></a></li>
            ); })}
            {!list.length ? <li className="small faint" style={{ padding: 10 }}>No concept matches.</li> : null}
          </ul>
          <div className="kicker">{list.length} of {CONCEPTS.length}</div>
        </aside>

        <div className="stack" style={{ minWidth: 0 }}>
          <div className="spread">
            <Segmented label="Graph" value={view} onChange={setView} options={[{ value: 'near', label: 'Neighbourhood' }, { value: 'whole', label: 'Whole Atlas' }]} />
            {view === 'near' && selected ? <Segmented label="Depth" value={depth} onChange={setDepth} options={[{ value: '1', label: 'Depth 1' }, { value: '2', label: 'Depth 2' }]} /> : null}
          </div>
          {view === 'whole' ? <Overview selected={selected?.id} />
            : selected ? <Graph id={selected.id} depth={depth === '2' ? 2 : 1} />
            : <Empty title="Choose a concept">Select a concept from the list to see what it builds on, what builds on it, what counters it and how it is measured. Or open the <a href="#atlas" onClick={(e) => { e.preventDefault(); setView('whole'); }}>whole Atlas</a>.</Empty>}
          {view === 'near' && selected ? <p className="small faint" style={{ margin: 0 }}>Left: what the concept builds on. Right: what builds on it. Above: what it counters and relates to. Below: how it is measured and evidenced. Every arrow is labelled in the direction it is read; line styles repeat the label.</p> : null}
          <div className="ins-panel-below">{selected ? <ConceptPanel c={selected} /> : params.concept ? <Empty title="Unknown concept">“{params.concept}” is not in the Atlas.</Empty> : null}</div>
        </div>
        <div className="ins-panel-side">{selected ? <ConceptPanel c={selected} /> : null}</div>
      </div>
    </div>
  );
}
