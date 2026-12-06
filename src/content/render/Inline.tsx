import { Fragment, type ReactNode } from 'react';
import { href } from '../../app/router.ts';
import { catalog } from './catalog.ts';
import { parseInline, plainText, type InlineNode } from './inline.ts';

function nodes(ns: InlineNode[]): ReactNode {
  return ns.map((n, i) => {
    switch (n.t) {
      case 'text': return <Fragment key={i}>{n.v}</Fragment>;
      case 'bold': return <strong key={i}>{nodes(n.c)}</strong>;
      case 'italic': return <em key={i}>{nodes(n.c)}</em>;
      case 'code': return <code key={i} className="cr-code">{n.v}</code>;
      case 'concept': {
        const c = catalog().concept(n.id);
        return <a key={i} className="cr-concept" href={href('atlas', { concept: n.id })} title={c ? `${c.name} — ${plainText(c.definition)}` : undefined}>{n.label}</a>;
      }
    }
  });
}

/** Academic text with its inline markup. Concept links the Atlas does not know stay plain text. */
export function Inline({ text }: { text: string }) {
  const cat = catalog();
  return <>{nodes(parseInline(text, { isConcept: (id) => !!cat.concept(id) }))}</>;
}

/** Prose that may hold several paragraphs separated by blank lines. */
export function Paragraphs({ text, className }: { text: string; className?: string }) {
  return <>{text.split(/\n\s*\n/).map((p, i) => <p key={i} className={className}><Inline text={p.trim()} /></p>)}</>;
}
