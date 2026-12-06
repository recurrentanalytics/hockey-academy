/** Research plans: the record, a rule-based checklist and the prompt for an external supervisor. Pure. */
import type { Reference } from '../../content/schema.ts';

export interface ResearchPlan {
  id: string; kind: 'research-plan'; createdAt: string; updatedAt: string;
  question: string; why: string; literature: string[]; method: string; data: string; threats: string; limitations: string;
}
export const emptyPlan = (id: string, now: string): ResearchPlan => ({ id, kind: 'research-plan', createdAt: now, updatedAt: now, question: '', why: '', literature: [], method: '', data: '', threats: '', limitations: '' });

export interface Flag { id: string; check: string; status: 'met' | 'open' | 'attention'; detail: string }
const STOP = new Set('about above after against among because before being between could does doing during every from have having into itself more most other over same should some such than that their them then there these they this those through under until very what when where which while whom whose will with would your better worse higher lower effect affect cause team teams player players game games hockey'.split(' '));
const words = (s: string) => (s.toLowerCase().match(/[a-z][a-z-]{3,}/g) ?? []).filter((w) => !STOP.has(w));
const has = (s: string, re: RegExp) => re.test(s.toLowerCase());

/** A checklist, not a judgement: each rule looks for the presence of something a plan should state. */
export function reviewPlan(p: ResearchPlan, refs: readonly Reference[]): Flag[] {
  const flag = (id: string, check: string, ok: boolean | 'attention', yes: string, no: string): Flag =>
    ({ id, check, status: ok === 'attention' ? 'attention' : ok ? 'met' : 'open', detail: ok === true ? yes : no });
  const q = p.question.trim(), basis = `${p.method} ${p.data}`;
  const shared = [...new Set(words(q))].filter((w) => words(basis).includes(w));
  const lit = p.literature.map((id) => refs.find((r) => r.id === id)).filter((r): r is Reference => !!r);
  const unread = lit.filter((r) => r.accessLevel !== 'full-text' && r.accessLevel !== 'abstract');
  const causal = has(q, /\b(cause|causes|caused|because|effect of|leads? to|impact|improves?|reduces?|increases?|makes?)\b/);
  const design = has(basis, /\b(experiment|random|control|natural experiment|before and after|instrument|difference-in-differences|matched)\b/);
  return [
    flag('question', 'A question is stated', q.length > 0 && (q.endsWith('?') || has(q, /^(does|do|is|are|how|what|which|why|to what|can|did|when|where)\b/)), 'The plan asks a question.', 'State the question as a question, in one sentence.'),
    flag('specific', 'The question is specific', words(q).length >= 4, 'The question names several specific terms.', 'The question has few specific terms; name what is compared, measured and in whom.'),
    flag('comparison', 'A comparison or control is named', has(`${q} ${p.method}`, /\b(compar\w*|versus|vs\.?|than|control\w*|baseline|relative to|between|difference|against)\b/), 'A comparison is named.', 'No comparison found: compared with what? Name the baseline or control.'),
    flag('measure', 'A measure is named', has(basis, /\b(rate|per|attempts?|frequency|percentage|proportion|share|mean|median|count|number of|correlation|regression|model|probability|time|speed|distance|score|difference)\b/), 'A measure or method of calculation is named.', 'Name the quantity to be measured and how it is calculated.'),
    flag('data', 'The data are named', p.data.trim().length >= 20, 'The data are described.', 'Describe the data: source, unit of observation, period.'),
    flag('sample', 'A sample is stated', has(basis, /\b\d[\d,.]*\s*(games?|seasons?|shots?|players?|teams?|shifts?|entries|clips?|trials?|events?|observations?|matches|runs?)\b|\bn\s*=\s*\d|\bsample\b/), 'A sample size or sample description is given.', 'State how many observations (games, shots, players, trials) the answer will rest on.'),
    flag('answerable', 'Question and data share terms', q.length > 0 && basis.trim().length > 0 ? (shared.length > 0 ? true : 'attention') : false, `Terms of the question appear in the method or data: ${shared.slice(0, 5).join(', ')}.`, q && basis.trim() ? 'None of the question’s terms appears in the method or data. Check that the stated data can answer this question.' : 'Needs a question and a description of method and data.'),
    flag('causal', 'Causal language matches the design', causal && !design ? 'attention' : true, causal ? 'The question is causal and the method names a design that could support it.' : 'The question does not use causal language.', 'The question uses causal language, but the method names no experiment, control or comparable design. An observational answer would be an association.'),
    flag('literature', 'Literature is chosen from the Library', lit.length >= 2 ? (unread.length ? 'attention' : true) : false, `${lit.length} verified records chosen.`, lit.length >= 2 ? `${unread.length} of the chosen records ${unread.length === 1 ? 'was' : 'were'} verified bibliographically only: the work was not read and cannot support a finding.` : 'Choose at least two verified records that bear on the question.'),
    flag('why', 'The reason for asking is given', p.why.trim().length >= 20, 'The plan says why the question matters.', 'Say what would change if the answer were known.'),
    flag('threats', 'Threats to validity are named', has(p.threats, /\b(sample|selection|confound\w*|bias\w*|score effects?|measurement|regression to the mean|reliab\w*|noise|chance|random\w*|generali[sz]\w*|recording|small)\b/), 'At least one recognised threat is named.', 'Name what could make the result wrong: sample size, selection, confounding, measurement, chance.'),
    flag('limitations', 'Expected limitations are stated', p.limitations.trim().length >= 20, 'Limitations are stated in advance.', 'State what the study will not be able to show.'),
  ];
}

export function supervisorPrompt(p: ResearchPlan, refs: readonly Reference[], flags: readonly Flag[]): string {
  const lit = p.literature.map((id) => refs.find((r) => r.id === id)).filter((r): r is Reference => !!r);
  return [
    'You are the Research Supervisor of The Hockey Academy, an institute for the academic study of ice hockey.',
    'Review the research plan below as a supervisor would before any data are examined: is the question answerable, is the design sound, what is missing.',
    'Use only the literature records supplied; do not cite any other work, statistic or finding. Where a record was verified bibliographically only, its content was not read: say so rather than relying on it.',
    'Do not answer the research question. Do not invent data.', '',
    'RESEARCH QUESTION', p.question.trim() || '(not stated)', '',
    'WHY IT MATTERS', p.why.trim() || '(not stated)', '',
    'LITERATURE (verified records from the Academy’s Research Library)',
    lit.length ? lit.map((r) => `- [${r.id}] ${r.authors.join('; ')} (${r.year ?? 'n.d.'}). ${r.title}. ${r.venue}. Access: ${r.accessLevel ?? 'bibliographic-only'}.${r.finding ? ` Finding as verified: ${r.finding}` : ''}`).join('\n') : '- none chosen', '',
    'METHOD', p.method.trim() || '(not stated)', '',
    'DATA NEEDED', p.data.trim() || '(not stated)', '',
    'THREATS TO VALIDITY', p.threats.trim() || '(not stated)', '',
    'EXPECTED LIMITATIONS', p.limitations.trim() || '(not stated)', '',
    'AUTOMATIC CHECKLIST (rule-based keyword checks, not a judgement)',
    flags.map((f) => `- ${f.check}: ${f.status}${f.status === 'met' ? '' : ` — ${f.detail}`}`).join('\n'), '',
    'Reply in four short sections: 1. Is the question answerable with the stated data? 2. Weaknesses of the design, most serious first. 3. What to add or change before starting. 4. One sharper version of the question.',
  ].join('\n');
}
