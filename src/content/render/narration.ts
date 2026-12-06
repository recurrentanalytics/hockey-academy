/**
 * Narration: a lesson turned into the sentences a speech engine reads aloud.
 * Pure — the speaking itself lives in src/app/speech.ts. One segment per block, so the reader can follow along;
 * a segment ends with a pause where the listener has to act (a recall question, a laboratory brief).
 */
import type { Block } from '../schema.ts';
import { plainText } from './inline.ts';

export interface Segment {
  /** index of the block in the lesson */
  block: number;
  /** what is said, already split into chunks a speech engine reads reliably */
  chunks: string[];
  /** stop after this segment and wait for the listener */
  pauseAfter?: boolean;
}

export interface NarrationLookup {
  taskPrompt: (taskId: string) => string | undefined;
  classWord: (cls: string) => string;
}

const SYMBOLS: [RegExp, string][] = [
  [/m\/s²/g, ' metres per second squared'],
  [/(\d)\s?m\/s\b/g, '$1 metres per second'],
  [/km\/h/g, 'kilometres per hour'],
  [/(\d)\s?mph\b/g, '$1 miles per hour'],
  [/(\d)\s?ms\b/g, '$1 milliseconds'],
  [/(\d)\s?kg\b/g, '$1 kilograms'],
  [/(\d)\s?°/g, '$1 degrees'],
  [/±/g, ' plus or minus '],
  [/≈/g, ' about '],
  [/√/g, 'the square root of '],
  [/²/g, ' squared'],
  [/·/g, ' times '],
  [/×/g, ' times '],
  [/÷/g, ' divided by '],
  [/−/g, ' minus '],
  [/θ/g, 'theta'], [/τ/g, 'tau'], [/η/g, 'eta'], [/α/g, 'alpha'], [/μ/g, 'mu'],
  [/_max\b/g, ' max'], [/_min\b/g, ' min'], [/_/g, ' '],
];

/** Make written notation speakable: units, Greek letters and operators in words. */
export function speakable(text: string): string {
  let s = plainText(text);
  for (const [re, w] of SYMBOLS) s = s.replace(re, w);
  return s.replace(/\s+/g, ' ').trim();
}

/** Formula text: operators that would otherwise be read as punctuation. */
export function speakFormula(text: string): string {
  return speakable(text.replace(/\s=\s/g, ' equals ').replace(/\s\/\s|\//g, ' over ').replace(/\s{2,}/g, ', '));
}

/**
 * Split into chunks of whole sentences, each at most `max` characters where a sentence allows it.
 * Some speech engines stop long utterances early; short chunks avoid it.
 */
export function chunk(text: string, max = 220): string[] {
  // a sentence ends at . ! ? ; or : followed by a space — not inside 9.81 or 1:41
  const sentences = text.split(/(?<=[.!?;:]["”’)]*)\s+/);
  const out: string[] = [];
  let cur = '';
  for (const raw of sentences) {
    const s = raw.trim();
    if (!s) continue;
    if (cur && (cur + ' ' + s).length > max) { out.push(cur); cur = s; } else cur = cur ? `${cur} ${s}` : s;
  }
  if (cur) out.push(cur);
  return out;
}

function say(block: number, text: string, pauseAfter = false): Segment[] {
  const chunks = chunk(text);
  return chunks.length ? [{ block, chunks, ...(pauseAfter ? { pauseAfter } : {}) }] : [];
}

export function narrationScript(blocks: readonly Block[], look: NarrationLookup): Segment[] {
  return blocks.flatMap((b, i): Segment[] => {
    switch (b.type) {
      case 'heading': return say(i, speakable(b.text) + '.');
      case 'prose': return say(i, speakable(b.text));
      case 'claim': return say(i, `${look.classWord(b.cls)}. ${speakable(b.text)}${b.note ? ' Note: ' + speakable(b.note) : ''}`);
      case 'quote': return say(i, `Quotation. ${speakable(b.text)}`);
      case 'formula': return say(i, `Formula: ${speakFormula(b.text)}.${b.where ? ' Where ' + speakable(b.where) : ''}`);
      case 'figure': return say(i, `Figure. ${speakable(b.caption)} See the screen.`);
      case 'table': {
        const rows = b.rows.map((r) => r.map((c, j) => (j === 0 ? speakable(c) : `${speakable(b.head[j] ?? '')} ${speakable(c)}`)).join(', ') + '.');
        return say(i, `Table. ${speakable(b.caption)} ${rows.join(' ')}`);
      }
      case 'positions': {
        const ps = b.positions.map((p, k) => `Position ${k + 1}: ${speakable(p.label)}. ${speakable(p.argument)}`).join(' ');
        return say(i, `Seminar question: ${speakable(b.question)} ${ps}${b.prompt ? ' Your task: ' + speakable(b.prompt) : ''}`, true);
      }
      case 'lab': return say(i, `Laboratory: ${speakable(b.title)}. ${speakable(b.brief)} Open it on the screen when you are ready.`, true);
      case 'task': {
        const p = look.taskPrompt(b.taskId);
        return p ? say(i, `Question. ${speakable(p)} Answer it on the screen, then continue.`, true) : [];
      }
      default: return [];
    }
  });
}
