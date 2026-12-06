/** Inline renderer for definitions and prompts shown in the institute rooms. Concept links lead into the Atlas. */
import { Fragment } from 'react';
import { concept } from '../../content/index.ts';
import { href } from '../../app/router.ts';
import { inlineTokens } from './inlineTokens.ts';

export function Inline({ text }: { text: string }) {
  return (
    <>
      {inlineTokens(text).map((k, i) => {
        switch (k.t) {
          case 'bold': return <strong key={i}>{k.text}</strong>;
          case 'italic': return <em key={i}>{k.text}</em>;
          case 'code': return <code key={i} className="mono">{k.text}</code>;
          case 'concept': {
            const c = concept(k.id);
            const shown = k.text ?? c?.name ?? k.id;
            // a link to a concept that has not been written yet stays plain text: nothing leads nowhere
            return c ? <a key={i} href={href('atlas', { concept: k.id })}>{shown}</a> : <Fragment key={i}>{shown}</Fragment>;
          }
          default: return <Fragment key={i}>{k.text}</Fragment>;
        }
      })}
    </>
  );
}
