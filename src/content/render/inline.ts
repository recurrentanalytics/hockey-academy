/**
 * Inline markup of academic text → a small tree. Pure; the React side is `Inline.tsx`.
 *
 *   **bold**   *italic*   `code`   [[concept-id]]   [[concept-id|shown text]]
 *
 * Bold and italic may contain the other kinds; code is literal. A marker without its partner is ordinary text.
 * A concept link whose id the Atlas does not know is rendered as plain text, never as a dead link.
 */
export type InlineNode =
  | { t: 'text'; v: string }
  | { t: 'bold'; c: InlineNode[] }
  | { t: 'italic'; c: InlineNode[] }
  | { t: 'code'; v: string }
  | { t: 'concept'; id: string; label: string };

export interface InlineOptions {
  /** Is this id a concept of the Atlas? Omitted: every id counts as known. */
  isConcept?: (id: string) => boolean;
}

/** The text shown for `[[id]]` when no label is given: the id read as words. */
export const conceptLabel = (id: string) => id.replace(/-/g, ' ');

const SPACE = /\s/;

export function parseInline(text: string, opt: InlineOptions = {}): InlineNode[] {
  const out: InlineNode[] = [];
  let buf = '';
  const flush = () => { if (buf) { push(out, { t: 'text', v: buf }); buf = ''; } };
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (ch === '`') {
      const end = text.indexOf('`', i + 1);
      if (end > i + 1) { flush(); out.push({ t: 'code', v: text.slice(i + 1, end) }); i = end + 1; continue; }
    } else if (ch === '[' && text[i + 1] === '[') {
      const end = text.indexOf(']]', i + 2);
      if (end > i + 2) {
        const inner = text.slice(i + 2, end);
        const bar = inner.indexOf('|');
        const id = (bar < 0 ? inner : inner.slice(0, bar)).trim();
        const label = (bar < 0 ? '' : inner.slice(bar + 1).trim()) || conceptLabel(id);
        if (id && !/[[\]\n]/.test(inner)) {
          flush();
          if (!opt.isConcept || opt.isConcept(id)) out.push({ t: 'concept', id, label });
          else push(out, { t: 'text', v: label });
          i = end + 2; continue;
        }
      }
    } else if (ch === '*') {
      const strong = text[i + 1] === '*';
      const mark = strong ? '**' : '*';
      const start = i + mark.length;
      const end = start < text.length && !SPACE.test(text[start]) ? closing(text, start, mark) : -1;
      if (end > start) {
        flush();
        out.push({ t: strong ? 'bold' : 'italic', c: parseInline(text.slice(start, end), opt) });
        i = end + mark.length; continue;
      }
      if (strong) { buf += '**'; i += 2; continue; }
    }
    buf += ch; i++;
  }
  flush();
  return out;
}

/** Index of the marker that closes an emphasis opened before `from`, or -1. Skips code spans and concept links. */
function closing(text: string, from: number, mark: '*' | '**'): number {
  let i = from;
  while (i < text.length) {
    const ch = text[i];
    if (ch === '`') { const e = text.indexOf('`', i + 1); if (e > 0) { i = e + 1; continue; } }
    if (ch === '[' && text[i + 1] === '[') { const e = text.indexOf(']]', i + 2); if (e > 0) { i = e + 2; continue; } }
    if (ch === '*') {
      const run = text[i + 1] === '*' ? 2 : 1;
      if (mark === '**' && run === 2 && !SPACE.test(text[i - 1])) return i;
      if (mark === '*' && run === 1 && !SPACE.test(text[i - 1])) return i;
      // inside italic, a bold pair is nested: step over it as a whole
      if (mark === '*' && run === 2) { const e = text.indexOf('**', i + 2); if (e > 0) { i = e + 2; continue; } }
      i += run; continue;
    }
    i++;
  }
  return -1;
}

function push(list: InlineNode[], n: InlineNode) {
  const last = list[list.length - 1];
  if (n.t === 'text' && last?.t === 'text') last.v += n.v; else list.push(n);
}

/** The words alone, markup removed: for labels, word counts and plain-text exports. */
export function plainText(text: string): string {
  const walk = (ns: InlineNode[]): string => ns.map((n) => (n.t === 'text' || n.t === 'code' ? n.v : n.t === 'concept' ? n.label : walk(n.c))).join('');
  return walk(parseInline(text));
}

/** Concept ids linked in a text, in order of first appearance. */
export function linkedConcepts(text: string): string[] {
  const ids: string[] = [];
  const walk = (ns: InlineNode[]) => { for (const n of ns) { if (n.t === 'concept') { if (!ids.includes(n.id)) ids.push(n.id); } else if (n.t === 'bold' || n.t === 'italic') walk(n.c); } };
  walk(parseInline(text));
  return ids;
}
