/** The drill sheet as text: what a coach prints or pastes into a practice plan. */
import type { Scenario } from '../tactics/engine/model.ts';
import { frameTimes } from '../tactics/engine/model.ts';

const list = (title: string, items: string[]) => (items.length ? `\n## ${title}\n${items.map((x) => `- ${x}`).join('\n')}\n` : '');

export function drillMarkdown(s: Scenario): string {
  const d = s.drill;
  const times = frameTimes(s);
  const pieces = s.entities.reduce<Record<string, number>>((n, e) => {
    const k = e.kind === 'player' ? (e.team === 'B' ? 'white players' : 'dark players') : e.kind === 'puck' ? 'puck' : e.kind === 'pucks' ? 'puck piles' : `${e.kind}s`;
    n[k] = (n[k] ?? 0) + 1; return n;
  }, {});
  const facts = [
    d?.objective && `**Objective.** ${d.objective}`,
    d && `**Difficulty.** ${d.difficulty}`,
    d?.ageGroup && `**Age group.** ${d.ageGroup}`,
    d?.duration && `**Duration.** ${d.duration}`,
    d?.equipment && `**Equipment.** ${d.equipment}`,
    `**Rink.** ${s.standard}, ${s.view === 'full' ? 'full ice' : s.view.replace('-', ' ')}`,
    `**On the ice.** ${Object.entries(pieces).map(([k, n]) => `${n} ${k}`).join(', ')}`,
  ].filter(Boolean).join('  \n');
  const steps = s.frames.map((f, i) => `${i + 1}. ${f.title ? `**${f.title}.** ` : ''}${f.note || '(no description)'}${i > 0 ? ` _(${times[i].toFixed(1)} s)_` : ''}`).join('\n');
  return `# ${s.title}\n\n${s.summary ? `${s.summary}\n\n` : ''}${facts}\n\n## Sequence\n${steps}\n`
    + list('Progressions', d?.progressions ?? []) + list('Coaching points', d?.coachingPoints ?? []) + list('Common mistakes', d?.commonMistakes ?? [])
    + (s.notes ? `\n## Notes\n${s.notes}\n` : '');
}

/** Lines of a textarea → list items. */
export const toLines = (text: string) => text.split('\n').map((x) => x.trim()).filter(Boolean);
