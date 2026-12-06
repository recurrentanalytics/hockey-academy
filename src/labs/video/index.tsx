/**
 * L6 · Video Analysis Studio — manual annotation of the student's own footage.
 * The video is a local file played through an object URL; it is never uploaded, copied or stored.
 * Only annotations are saved (records collection `video-projects`, one small document per project).
 */
import { useRef, useState } from 'react';
import { navigate, useRoute } from '../../app/router.ts';
import { useSettings } from '../../app/settings.ts';
import { downloadText, newId, records, useCollection } from '../../records/store.ts';
import { Button, Empty, fmt, PageHeader, Panel } from '../../ui/index.tsx';
import { exportBaseName } from './engine/csv.ts';
import { exportProject, importProject } from './engine/io.ts';
import { createProject, formatBytes, type VideoProject } from './engine/project.ts';
import { formatDuration } from './engine/time.ts';
import { pickVideo, VIDEO_ACCEPT } from './ui/Stage.tsx';
import { Studio } from './ui/Studio.tsx';
import './video.css';

const COLLECTION = 'video-projects';

export default function Page() {
  const route = useRoute();
  const settings = useSettings();
  const projects = useCollection<VideoProject>(COLLECTION);
  const [handed, setHanded] = useState<{ id: string; file: File } | null>(null);
  const [notice, setNotice] = useState('');
  const [over, setOver] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const jsonInput = useRef<HTMLInputElement>(null);
  const open = projects.find((p) => p.id === route.params.project);

  const start = async (file: File | null) => {
    if (!file) { setNotice('That is not a video file.'); return; }
    // The duration is filled in by the studio once the browser has read the file's metadata.
    const known = projects.find((p) => p.file && p.file.name === file.name && p.file.size === file.size);
    const project = known ?? createProject({ id: newId('vp'), file: { name: file.name, size: file.size, duration: 0 }, standard: settings.standard });
    if (!known) await records().save(COLLECTION, project);
    setHanded({ id: project.id, file });
    navigate('lab-video', { project: project.id });
  };
  const importJson = async (file: File | undefined) => {
    if (!file) return;
    const r = importProject(await file.text(), { newId: newId('vp') });
    if (!r.ok) { setNotice(r.error); return; }
    await records().save(COLLECTION, r.project);
    setNotice(`Imported “${r.project.title}”. ${r.warnings.join(' ')}`);
  };

  if (open) {
    return (
      <div className="page wide vas">
        <Studio key={open.id} initial={open} initialFile={handed?.id === open.id ? handed.file : null}
          onClose={() => { setHanded(null); navigate('lab-video'); }} onDeleted={() => { setHanded(null); navigate('lab-video'); }} />
        <p className="small faint vas-foot">Local file · nothing uploaded · only your annotations are saved · footage copyright stays with its owner.</p>
      </div>
    );
  }

  const sorted = [...projects].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return (
    <div className="page vas">
      <PageHeader code="L6 · Laboratory" title="Video Analysis Studio"
        lede="Annotate your own footage by hand: mark situations, cut clips, analyse decisions, follow a player on the rink diagram, and write a scouting report with timestamps." />
      <div className="vas-lobby">
        <div
          className="vas-drop" data-over={over}
          onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); void start(pickVideo(e.dataTransfer.files)); }}
        >
          <div className="kicker">Begin</div>
          <h3>Open a video file from this device</h3>
          <p className="small muted">Choose a file or drop it here. A file you have annotated before reopens its project.</p>
          <div className="row">
            <Button onClick={() => fileInput.current?.click()}>Choose a video file</Button>
            <Button variant="ghost" onClick={() => jsonInput.current?.click()}>Import a project (JSON)</Button>
          </div>
          <input ref={fileInput} type="file" accept={VIDEO_ACCEPT} className="sr-only" tabIndex={-1} aria-label="Video file" data-testid="vas-file"
            onChange={(e) => { const f = pickVideo(e.target.files); e.target.value = ''; void start(f); }} />
          <input ref={jsonInput} type="file" accept="application/json,.json" className="sr-only" tabIndex={-1} aria-label="Project JSON file"
            onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; void importJson(f); }} />
          {notice || route.params.project ? <p className="small vas-say" role="status">{notice || 'That project is not in your records.'}</p> : null}
        </div>
        <div className="vas-privacy">
          <div><h4>The video stays where it is</h4><p className="small">The file is read from your device by this browser and played through a temporary local address. It is never uploaded, copied or stored by the Academy.</p></div>
          <div><h4>Only annotations are saved</h4><p className="small">A project records the file's name, size and length, and your markers, clips, tracks and report. When you reopen it you select the file again; the studio warns you if it looks different.</p></div>
          <div><h4>Everything is your observation</h4><p className="small">The studio detects and tracks nothing. Every marker, position and path is placed by you, and every number derived from them is labelled as an estimate from manual work.</p></div>
          <div><h4>Copyright</h4><p className="small">The footage remains the property of its owner. Nothing is redistributed: exports contain timestamps and your notes, not pictures.</p></div>
        </div>
      </div>

      <Panel title="Your projects" flush>
        {sorted.length === 0 ? <div className="vas-pad"><Empty title="No projects yet">Open a video file to start one.</Empty></div> : (
          <div className="tbl-wrap">
            <table className="tbl">
              <thead><tr><th>Project</th><th>Footage</th><th className="n">Markers</th><th className="n">Clips</th><th>Changed</th><th /></tr></thead>
              <tbody>
                {sorted.map((p) => (
                  <tr key={p.id}>
                    <td><a href={`#lab-video?project=${encodeURIComponent(p.id)}`}><b>{p.title}</b></a></td>
                    <td className="mono small">{p.file ? `${p.file.name} · ${formatBytes(p.file.size)}${p.file.duration ? ` · ${formatDuration(p.file.duration)}` : ''}` : '—'}</td>
                    <td className="n">{p.markers.length}</td><td className="n">{p.clips.length}</td>
                    <td className="small">{fmt.date(p.updatedAt)}</td>
                    <td className="vas-rowact">
                      <Button small variant="ghost" onClick={() => navigate('lab-video', { project: p.id })}>Open</Button>
                      <Button small variant="quiet" onClick={() => downloadText(`${exportBaseName(p)}.video-project.json`, exportProject(p))}>JSON</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
