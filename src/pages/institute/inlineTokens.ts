/** Tokenizer for the inline markup of content text: **bold**, *italic*, `code`, [[concept]] / [[concept|shown text]]. */
export type InlineToken =
  | { t: 'text'; text: string }
  | { t: 'bold' | 'italic' | 'code'; text: string }
  | { t: 'concept'; id: string; text: string | null };

const PATTERN = /\*\*([^*]+)\*\*|\*([^*\s][^*]*)\*|`([^`]+)`|\[\[([^\]|]+)(?:\|([^\]]*))?\]\]/g;

export function inlineTokens(text: string): InlineToken[] {
  const out: InlineToken[] = [];
  let last = 0;
  for (const m of text.matchAll(PATTERN)) {
    const at = m.index ?? 0;
    if (at > last) out.push({ t: 'text', text: text.slice(last, at) });
    if (m[1] !== undefined) out.push({ t: 'bold', text: m[1] });
    else if (m[2] !== undefined) out.push({ t: 'italic', text: m[2] });
    else if (m[3] !== undefined) out.push({ t: 'code', text: m[3] });
    else out.push({ t: 'concept', id: m[4].trim(), text: m[5]?.trim() || null });
    last = at + m[0].length;
  }
  if (last < text.length) out.push({ t: 'text', text: text.slice(last) });
  return out;
}

/** The same text with the markup removed (for search and plain summaries). */
export function plainText(text: string, nameOf: (id: string) => string | undefined = () => undefined): string {
  return inlineTokens(text).map((k) => (k.t === 'concept' ? k.text ?? nameOf(k.id) ?? k.id : k.text)).join('');
}
