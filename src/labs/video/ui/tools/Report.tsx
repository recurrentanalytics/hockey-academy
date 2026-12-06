/** The scouting report: six sections, timestamp references that seek the player, Markdown export, submission to the transcript. */
import { useRef, useState } from 'react';
import { submitArtefact } from '../../../../learning/ledger.ts';
import { downloadText } from '../../../../records/store.ts';
import { Button } from '../../../../ui/index.tsx';
import { exportBaseName } from '../../engine/csv.ts';
import { setReportSection, type ReportKey } from '../../engine/project.ts';
import { clipReference, insertAt, markerReference, parseReferences, REPORT_SECTIONS, reportIsEmpty, reportMarkdown, reportWordCount } from '../../engine/report.ts';
import { formatTime } from '../../engine/time.ts';
import { Note, TimeLink } from '../bits.tsx';
import { useStudio } from '../context.ts';
import { targetLabel } from './Decisions.tsx';

export function ReportTool() {
  const s = useStudio();
  const { project } = s;
  const [focus, setFocus] = useState<ReportKey>('observations');
  const [submitted, setSubmitted] = useState(false);
  const areas = useRef<Partial<Record<ReportKey, HTMLTextAreaElement | null>>>({});
  const insert = (value: string) => {
    const [kind, id] = value.split('|');
    const text = kind === 'clip'
      ? (() => { const c = project.clips.find((x) => x.id === id); return c ? clipReference(c) : ''; })()
      : (() => { const m = project.markers.find((x) => x.id === id); return m ? markerReference(m, project) : ''; })();
    if (!text) return;
    const el = areas.current[focus];
    const cur = project.report[focus];
    const r = insertAt(cur, el?.selectionStart ?? cur.length, el?.selectionEnd ?? cur.length, text);
    s.apply((p) => setReportSection(p, focus, r.text));
    requestAnimationFrame(() => { el?.focus(); el?.setSelectionRange(r.caret, r.caret); });
  };
  const submit = async () => {
    await submitArtefact({ collection: 'video-projects', id: project.id, label: `Scouting report — ${project.title}`, concepts: [], note: `${reportWordCount(project)} words; ${project.markers.length} markers, ${project.clips.length} clips, ${project.decisions.length} decision analyses. Manual observation.` });
    setSubmitted(true);
    s.say('Filed in your transcript as a self-assessed laboratory artefact.');
  };
  const section = REPORT_SECTIONS.find((x) => x.key === focus)!;
  return (
    <div className="stack">
      <div className="spread">
        <h4>Scouting report</h4>
        <span className="mono small muted">{reportWordCount(project)} words</span>
      </div>
      <div className="vas-filters">
        <label><span className="label">Insert a reference into “{section.title}”</span>
          <select value="" onChange={(e) => insert(e.target.value)} disabled={project.markers.length + project.clips.length === 0}>
            <option value="">Choose a marker or clip…</option>
            {project.clips.length ? <optgroup label="Clips">{project.clips.map((c) => <option key={c.id} value={`clip|${c.id}`}>{formatTime(c.start)}–{formatTime(c.end)} · {c.title}</option>)}</optgroup> : null}
            {project.markers.length ? <optgroup label="Markers">{project.markers.map((m) => <option key={m.id} value={`marker|${m.id}`}>{formatTime(m.t)} · {targetLabel(project, { kind: 'marker', id: m.id })}</option>)}</optgroup> : null}
          </select>
        </label>
      </div>
      <Note>A reference is a timestamp in square brackets — <span className="mono">[01:23.4]</span> or <span className="mono">[01:20.0–01:31.5]</span>. You can also type one. Under each section the references appear as links that move the player.</Note>
      {REPORT_SECTIONS.map((sec) => {
        const refs = parseReferences(project.report[sec.key]).filter((p) => p.type === 'ref');
        return (
          <div className="field vas-section" key={sec.key} data-on={focus === sec.key}>
            <label className="label" htmlFor={`vas-rep-${sec.key}`}>{sec.title}</label>
            <textarea id={`vas-rep-${sec.key}`} rows={sec.key === 'observations' ? 6 : 4} value={project.report[sec.key]} placeholder={sec.prompt}
              ref={(el) => { areas.current[sec.key] = el; }} onFocus={() => setFocus(sec.key)}
              onChange={(e) => s.apply((p) => setReportSection(p, sec.key, e.target.value), `rep:${sec.key}`)} />
            {refs.length ? <div className="vas-refs"><span className="kicker">Go to</span>{refs.map((r, i) => (r.type === 'ref' ? <TimeLink key={i} t={r.t} end={r.end} onSeek={s.seek} /> : null))}</div> : null}
            {sec.key === 'decisions' && project.decisions.length ? <div className="hint">{project.decisions.length} structured analys{project.decisions.length === 1 ? 'is' : 'es'} from the Decisions tab will be appended here on export.</div> : null}
          </div>
        );
      })}
      <div className="row">
        <Button small onClick={() => downloadText(`${exportBaseName(project)}-report.md`, reportMarkdown(project, new Date().toISOString().slice(0, 10)), 'text/markdown')}>Export as Markdown</Button>
        <Button small variant="ghost" disabled={reportIsEmpty(project) || submitted} onClick={() => { void submit(); }}>{submitted ? 'Submitted to transcript' : 'Submit to transcript'}</Button>
      </div>
      <Note>Submission files the report as evidence of applied work, self-assessed until an Examiner grades it. The report is your reading of one piece of footage; say so in the limitations.</Note>
    </div>
  );
}
