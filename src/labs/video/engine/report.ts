/**
 * The scouting report: six sections of the student's own prose, with timestamp references.
 *
 * A reference is plain text in square brackets — `[01:23.4]` for a moment, `[01:20.0–01:31.5]` for a stretch.
 * In the studio every such reference is a link that seeks the player; in the exported Markdown it stays
 * readable as it is. Because references are literal timestamps, a report still makes sense if a marker is
 * later moved or deleted.
 */
import { categoryOf } from './categories.ts';
import { formatBytes, targetTime, type Clip, type Decision, type Marker, type ReportKey, type VideoProject } from './project.ts';
import { formatDuration, formatTime, parseTime } from './time.ts';

export interface ReportSection { key: ReportKey; title: string; prompt: string }

export const REPORT_SECTIONS: readonly ReportSection[] = [
  { key: 'context', title: 'Context', prompt: 'What footage is this — teams, level, date, score state, camera position, how much of the game it covers — and what question are you asking of it?' },
  { key: 'observations', title: 'Observations', prompt: 'What you saw, each tied to a timestamp. Describe before you judge.' },
  { key: 'patterns', title: 'Patterns', prompt: 'What recurs across observations, and how often (give counts and n). What does not fit the pattern?' },
  { key: 'decisions', title: 'Decision analysis', prompt: 'Selected decisions: the options that were available, the choice made, and what principle is involved. Structured analyses from the Decisions tab are appended on export.' },
  { key: 'conclusions', title: 'Conclusions', prompt: 'What the observations support — and no more than that.' },
  { key: 'limitations', title: 'Limitations of the observation', prompt: 'One observer, manual tagging, the camera angle, what was off-screen, sample size, your own definitions. What would change your conclusion?' },
];

const CLOCK = String.raw`\d{1,4}:\d{2}(?:\.\d)?`;
const REF = new RegExp(String.raw`\[(${CLOCK})(?:\s*[–-]\s*(${CLOCK}))?\]`, 'g');

export function timeReference(t: number, end?: number): string {
  return end === undefined ? `[${formatTime(t)}]` : `[${formatTime(t)}–${formatTime(end)}]`;
}
/** "[01:23.4] Zone entry — carried (controlled) · Team A · #9" */
export function markerReference(marker: Marker, project: VideoProject): string {
  const cat = categoryOf(project.categories, marker.category);
  const bits = [`${cat.label}${marker.outcome ? ` (${marker.outcome})` : ''}`];
  if (marker.team) bits.push(project.teams[marker.team]);
  if (marker.player) bits.push(marker.player);
  return `${timeReference(marker.t)} ${bits.join(' · ')}`;
}
/** "[01:20.0–01:31.5] “Breakout under pressure”" */
export function clipReference(clip: Clip): string {
  return `${timeReference(clip.start, clip.end)} “${clip.title}”`;
}

export type ReportPiece = { type: 'text'; text: string } | { type: 'ref'; text: string; t: number; end?: number };

/** Split prose into plain text and timestamp references. */
export function parseReferences(text: string): ReportPiece[] {
  const out: ReportPiece[] = [];
  let last = 0;
  for (const m of text.matchAll(REF)) {
    const t = parseTime(m[1]);
    const end = m[2] ? parseTime(m[2]) : undefined;
    if (t === null || end === null) continue;
    const at = m.index ?? 0;
    if (at > last) out.push({ type: 'text', text: text.slice(last, at) });
    out.push(end !== undefined && end > t ? { type: 'ref', text: m[0], t, end } : { type: 'ref', text: m[0], t });
    last = at + m[0].length;
  }
  if (last < text.length) out.push({ type: 'text', text: text.slice(last) });
  return out;
}

/** Put `insert` at a text selection, with a space or line break around it where the prose needs one. */
export function insertAt(text: string, start: number, end: number, insert: string): { text: string; caret: number } {
  const a = Math.max(0, Math.min(start, text.length));
  const b = Math.max(a, Math.min(end, text.length));
  const before = text.slice(0, a), after = text.slice(b);
  const lead = before === '' || /\s$/.test(before) ? '' : ' ';
  const trail = after === '' || /^\s/.test(after) ? '' : ' ';
  const next = `${before}${lead}${insert}${trail}${after}`;
  return { text: next, caret: (before + lead + insert).length };
}

export function reportIsEmpty(project: VideoProject): boolean {
  return REPORT_SECTIONS.every((s) => project.report[s.key].trim() === '');
}
export function reportWordCount(project: VideoProject): number {
  return REPORT_SECTIONS.reduce((n, s) => n + (project.report[s.key].trim().match(/\S+/g)?.length ?? 0), 0);
}

function decisionMarkdown(project: VideoProject, d: Decision): string {
  const at = targetTime(project, d.target);
  const where = at ? timeReference(at.t, at.end) : '[target removed]';
  const target = d.target.kind === 'marker'
    ? (() => { const m = project.markers.find((x) => x.id === d.target.id); return m ? categoryOf(project.categories, m.category).label : 'marker'; })()
    : `“${project.clips.find((x) => x.id === d.target.id)?.title ?? 'clip'}”`;
  const lines = [`### ${where} ${target}`, ''];
  const row = (label: string, value: string) => { if (value.trim()) lines.push(`- **${label}:** ${value.trim().replace(/\s*\n\s*/g, ' ')}`); };
  row('Situation', d.situation);
  if (d.options.length) { lines.push('- **Options available:**'); for (const o of d.options) lines.push(`  - ${o}`); }
  row('Decision taken', d.decision);
  row('Outcome', d.outcome);
  row('Better alternative', d.alternative);
  row('Principle involved', d.principle);
  return lines.join('\n');
}

/** The whole report as Markdown. `date` is passed in so the function stays pure. */
export function reportMarkdown(project: VideoProject, date: string): string {
  const out: string[] = [`# Scouting report — ${project.title}`, ''];
  const f = project.file;
  out.push(`- Footage: ${f ? `${f.name} (${formatBytes(f.size)}, ${formatDuration(f.duration)})` : 'not recorded'}`);
  out.push(`- Teams: A = ${project.teams.A}; B = ${project.teams.B}`);
  out.push(`- Annotations: ${project.markers.length} markers, ${project.clips.length} clips, ${project.tracks.length} manual tracks, ${project.decisions.length} decision analyses`);
  out.push(`- Exported: ${date}`);
  out.push('- Method: manual observation by one student in the Hockey Academy Video Analysis Studio. No automatic tracking or detection was used; timestamps `[mm:ss.t]` refer to the footage file.');
  out.push('');
  for (const s of REPORT_SECTIONS) {
    out.push(`## ${s.title}`, '');
    const text = project.report[s.key].trim();
    out.push(text === '' ? '_Not written yet._' : text, '');
    if (s.key === 'decisions' && project.decisions.length > 0) {
      for (const d of project.decisions) out.push(decisionMarkdown(project, d), '');
    }
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n';
}
