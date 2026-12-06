/** Lesson blocks → the page. One component per block type; all text goes through the inline markup. */
import type { Block, Task } from '../schema.ts';
import { EvidenceChip, LinkButton } from '../../ui/index.tsx';
import { href } from '../../app/router.ts';
import { destination } from '../../app/destinations.ts';
import { reference, shortCite } from '../library.ts';
import { catalog } from './catalog.ts';
import { Inline, Paragraphs } from './Inline.tsx';
import { Cite } from './Cite.tsx';
import { FigureView } from './figures/Figure.tsx';
import { OpenTaskCard, RecallTask, type AutoAnswer } from './Tasks.tsx';
import type { AutoGrade } from './grading.ts';
import './render.css';

export interface BlockContext {
  /** called when the student checks an inline recall item */
  onRecall?: (task: Task, grade: AutoGrade, answer: AutoAnswer) => void;
  /** a short note shown on a recall item, e.g. when it was last answered */
  recallNote?: (taskId: string) => string | undefined;
}

export const headingId = (i: number) => `cr-h-${i}`;
const NUMERIC = /^[−-]?[\d.,]+(\s?(%|m|cm|ft|in|s|min))?$/;

export function BlockView({ block: b, index, ctx }: { block: Block; index: number; ctx: BlockContext }) {
  switch (b.type) {
    case 'heading': return <h2 className="cr-h" id={headingId(index)}><Inline text={b.text} /></h2>;
    case 'prose': return <Paragraphs text={b.text} className="cr-prose" />;
    case 'claim': return (
      <div className="cr-claim" data-cls={b.cls}>
        <EvidenceChip cls={b.cls} />
        <p><Inline text={b.text} /></p>
        {b.note ? <p className="small muted"><Inline text={b.note} /></p> : null}
        <Cite rules={b.rules} sources={b.sources} />
      </div>
    );
    case 'figure': return (
      <figure className="cr-figure">
        <FigureView figure={b.figure} />
        <figcaption>{b.cls ? <EvidenceChip cls={b.cls} /> : null}<span><Inline text={b.caption} /></span></figcaption>
      </figure>
    );
    case 'table': return (
      <figure className="cr-figure cr-table">
        <div className="tbl-wrap"><table className="tbl">
          <thead><tr>{b.head.map((h, i) => <th key={i}><Inline text={h} /></th>)}</tr></thead>
          <tbody>{b.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className={NUMERIC.test(c.trim()) ? 'n' : undefined}><Inline text={c} /></td>)}</tr>)}</tbody>
        </table></div>
        <figcaption>{b.cls ? <EvidenceChip cls={b.cls} /> : null}<span><Inline text={b.caption} /></span></figcaption>
        <Cite rules={b.rules} sources={b.sources} />
      </figure>
    );
    case 'quote': {
      const r = reference(b.source);
      return (
        <blockquote className="cr-quote">
          <p><Inline text={b.text} /></p>
          <footer>— {r ? <a href={href('library', { ref: b.source })}>{shortCite(r)}</a> : b.source}{r ? <>, <i>{r.title}</i></> : null}{b.locator ? `, ${b.locator}` : ''}</footer>
        </blockquote>
      );
    }
    case 'formula': return (
      <figure className="cr-formula">
        <div className="cr-formula-eq" role="math" aria-label={b.text}>{b.text}</div>
        {b.where || b.cls ? <figcaption>{b.cls ? <EvidenceChip cls={b.cls} /> : null}{b.where ? <span><Inline text={b.where} /></span> : null}</figcaption> : null}
        <Cite rules={b.rules} sources={b.sources} />
      </figure>
    );
    case 'task': {
      const t = catalog().task(b.taskId);
      if (!t) return <div className="cr-pending">Task in preparation.</div>;
      return t.kind === 'open' ? <OpenTaskCard task={t} /> : <RecallTask task={t} note={ctx.recallNote?.(t.id)} onGraded={(g, a) => ctx.onRecall?.(t, g, a)} />;
    }
    case 'lab': return (
      <div className="cr-lab">
        <span className="kicker">Laboratory · {destination(b.lab)?.label ?? b.lab}</span>
        <h3>{b.title}</h3>
        <Paragraphs text={b.brief} />
        <LinkButton href={href(b.lab, b.params ?? {})}>Open the laboratory</LinkButton>
      </div>
    );
    case 'positions': return (
      <section className="cr-positions">
        <span className="kicker">Seminar question</span>
        <h3><Inline text={b.question} /></h3>
        <div className="cr-pos-grid">
          {b.positions.map((p, i) => (
            <div key={i} className="cr-pos">
              <div className="cr-pos-head"><span className="label">Position {String.fromCharCode(65 + i)}</span><EvidenceChip cls={p.cls} /></div>
              <h4><Inline text={p.label} /></h4>
              <Paragraphs text={p.argument} />
              <Cite rules={p.rules} sources={p.sources} />
            </div>
          ))}
        </div>
        {b.prompt ? <p className="cr-pos-prompt"><span className="label">For discussion</span> <Inline text={b.prompt} /></p> : null}
      </section>
    );
  }
}

/** `reading`: index of the block being read aloud, highlighted and kept in view. */
export function Blocks({ blocks, ctx = {}, reading = -1 }: { blocks: Block[]; ctx?: BlockContext; reading?: number }) {
  return (
    <div className="cr-blocks">
      {blocks.map((b, i) => (
        <div key={i} className="cr-b" id={`cr-b-${i}`} data-type={b.type} data-reading={i === reading || undefined}>
          <BlockView block={b} index={i} ctx={ctx} />
        </div>
      ))}
    </div>
  );
}
