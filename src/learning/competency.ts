/**
 * Competency rules. A level is never asserted; it is derived from the evidence ledger.
 *
 *   1  terminology   two or more recall items on the concept, recent accuracy ≥ 70 %
 *                    (a passed written explanation also demonstrates terminology)
 *   2  can explain   level 1 + a rubric-graded written explanation ≥ 60 %
 *   3  can analyze   level 2 + a rubric-graded analysis ≥ 60 % (scenario, diagram, statistics, video)
 *   4  can apply     level 3 + an applied laboratory artefact ≥ 60 %, graded by the Examiner (not self-assessed)
 *   5  can evaluate  level 4 + a defended critique or research paper ≥ 70 %, graded by the Examiner
 *
 * Self-assessed open work is recorded and counts up to level 3, flagged as self-assessed.
 * Multiple choice alone can never lift a concept above level 1.
 */
import type { Evidence, Level } from './types.ts';

export const RULES = {
  recallItems: 2,
  recallWindow: 5,
  recallAccuracy: 0.7,
  pass: 0.6,
  passTop: 0.7,
} as const;

export interface ConceptCompetency {
  concept: string;
  level: Level;
  /** evidence ids that carry each achieved level */
  basis: Partial<Record<Level, string[]>>;
  /** true when level 2 or 3 rests on self-assessed work */
  selfAssessed: boolean;
  recall: { items: number; accuracy: number | null };
  /** what would raise the level next, in words */
  next: string;
  lastActivity: string | null;
}

const byDate = (a: Evidence, b: Evidence) => a.date.localeCompare(b.date);

export function competencyFor(concept: string, ledger: readonly Evidence[]): ConceptCompetency {
  const ev = ledger.filter((e) => e.concepts.includes(concept)).sort(byDate);
  const recall = ev.filter((e) => e.kind === 'recall');
  const window = recall.slice(-RULES.recallWindow);
  const accuracy = window.length ? window.reduce((s, e) => s + e.score, 0) / window.length : null;

  const best = (kinds: Evidence['kind'][], min: number, examinerOnly: boolean) =>
    ev.filter((e) => kinds.includes(e.kind) && e.score >= min && (!examinerOnly || e.grader === 'ai-examiner'))
      .sort((a, b) => (a.grader === 'self' ? 1 : 0) - (b.grader === 'self' ? 1 : 0) || b.score - a.score)[0];

  const explanation = best(['explanation'], RULES.pass, false);
  const analysis = best(['analysis'], RULES.pass, false);
  const artefact = best(['lab-artefact'], RULES.pass, true);
  const paper = best(['critique', 'research-paper'], RULES.passTop, true);

  const basis: ConceptCompetency['basis'] = {};
  let level: Level = 0;
  const recallOk = recall.length >= RULES.recallItems && (accuracy ?? 0) >= RULES.recallAccuracy;
  if (recallOk || explanation) {
    level = 1;
    basis[1] = recallOk ? window.map((e) => e.id) : [explanation!.id];
    if (explanation) {
      level = 2; basis[2] = [explanation.id];
      if (analysis) {
        level = 3; basis[3] = [analysis.id];
        if (artefact) {
          level = 4; basis[4] = [artefact.id];
          if (paper) { level = 5; basis[5] = [paper.id]; }
        }
      }
    }
  }
  const selfAssessed = (level >= 2 && explanation?.grader === 'self') || (level >= 3 && analysis?.grader === 'self');

  const next = ((): string => {
    switch (level) {
      case 0: return ev.length
        ? `Answer recall items correctly (${recall.length}/${RULES.recallItems} so far, ${Math.round(RULES.recallAccuracy * 100)} % needed).`
        : 'Study the concept and answer its first recall items.';
      case 1: return 'Submit a written explanation and have it graded against the rubric.';
      case 2: return 'Complete a graded analysis: a tactical scenario, diagram, statistical or video interpretation.';
      case 3: return 'Produce an applied artefact in a laboratory and submit it to the Examiner (self-assessment does not count here).';
      case 4: return 'Defend a critique or research paper before the Examiner.';
      default: return 'Highest level reached. Keep it alive through research.';
    }
  })();

  return {
    concept, level, basis, selfAssessed,
    recall: { items: recall.length, accuracy },
    next,
    lastActivity: ev.length ? ev[ev.length - 1].date : null,
  };
}

export function competencyMap(concepts: readonly string[], ledger: readonly Evidence[]): Map<string, ConceptCompetency> {
  const out = new Map<string, ConceptCompetency>();
  for (const c of concepts) out.set(c, competencyFor(c, ledger));
  return out;
}

/** Distribution of levels over a set of concepts: [n0, n1, n2, n3, n4, n5]. */
export function levelHistogram(items: Iterable<ConceptCompetency>): number[] {
  const h = [0, 0, 0, 0, 0, 0];
  for (const c of items) h[c.level]++;
  return h;
}
