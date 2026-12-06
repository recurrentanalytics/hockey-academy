/**
 * CSV export of markers, clips and tracks. Columns are stable (new ones are only ever appended), timestamps are
 * given twice — seconds and `mm:ss.t` — and positions are in the stored, normalised frame (Team A attacks +x).
 */
import { categoryOf } from './categories.ts';
import { periodIndexAt, type VideoProject } from './project.ts';
import { formatSeconds, formatTime } from './time.ts';
import { trackSegments } from './tracking.ts';

export const MARKER_COLUMNS = [
  'id', 't_seconds', 't_clock', 'period', 'category_id', 'category', 'outcome', 'team', 'team_name', 'player', 'x_norm_m', 'y_norm_m', 'note',
] as const;
export const CLIP_COLUMNS = [
  'id', 'start_seconds', 'start_clock', 'end_seconds', 'end_clock', 'duration_seconds', 'title', 'tags', 'note',
] as const;
export const TRACK_COLUMNS = [
  'track_id', 'player', 'team', 'sample', 't_seconds', 't_clock', 'x_norm_m', 'y_norm_m', 'segment_distance_m_estimate', 'segment_speed_m_per_s_estimate',
] as const;

type Cell = string | number | null | undefined;

/** One CSV field (RFC 4180): quoted when it holds a comma, quote or line break. */
export function csvCell(v: Cell): string {
  if (v === null || v === undefined) return '';
  const s = typeof v === 'number' ? (Number.isFinite(v) ? String(v) : '') : v;
  return /[",\r\n]/.test(s) || /^\s|\s$/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
export function toCsv(columns: readonly string[], rows: readonly Cell[][]): string {
  return [columns.map(csvCell).join(','), ...rows.map((r) => r.map(csvCell).join(','))].join('\r\n') + '\r\n';
}

/** A minimal RFC 4180 reader, used to check that what is written can be read back. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false; }
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += ch;
  }
  if (cell !== '' || row.length > 0) { row.push(cell); rows.push(row); }
  return rows;
}

const pos = (v: number | undefined) => (v === undefined ? '' : v.toFixed(1));

export function markersCsv(project: VideoProject): string {
  return toCsv(MARKER_COLUMNS, project.markers.map((m) => [
    m.id, formatSeconds(m.t), formatTime(m.t), periodIndexAt(project, m.t) + 1,
    m.category, categoryOf(project.categories, m.category).label, m.outcome ?? '',
    m.team ?? '', m.team ? project.teams[m.team] : '', m.player ?? '', pos(m.pos?.x), pos(m.pos?.y), m.note,
  ]));
}

export function clipsCsv(project: VideoProject): string {
  return toCsv(CLIP_COLUMNS, project.clips.map((c) => [
    c.id, formatSeconds(c.start), formatTime(c.start), formatSeconds(c.end), formatTime(c.end), formatSeconds(c.end - c.start),
    c.title, c.tags.join('; '), c.note,
  ]));
}

/** One row per sample. The segment columns describe the straight line from the previous sample (empty on the first). */
export function tracksCsv(project: VideoProject): string {
  const rows: Cell[][] = [];
  for (const tr of project.tracks) {
    const segments = trackSegments(tr);
    const samples = [...tr.samples].sort((a, b) => a.t - b.t);
    samples.forEach((s, i) => {
      const seg = i > 0 ? segments[i - 1] : null;
      rows.push([
        tr.id, tr.player, tr.team ?? '', i + 1, formatSeconds(s.t), formatTime(s.t), s.x.toFixed(1), s.y.toFixed(1),
        seg ? seg.distance.toFixed(2) : '', seg && seg.speed !== null ? seg.speed.toFixed(2) : '',
      ]);
    });
  }
  return toCsv(TRACK_COLUMNS, rows);
}

/** A file-system-friendly base name for exports. */
export function exportBaseName(project: VideoProject): string {
  const base = project.title.normalize('NFKD').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-').toLowerCase();
  return base || 'video-analysis';
}
