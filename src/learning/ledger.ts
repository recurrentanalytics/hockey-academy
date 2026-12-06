/** Writing to the evidence ledger. The ledger is the only source of competency levels. */
import { newId, records, useCollection } from '../records/store.ts';
import type { Evidence, EvidenceKind, ExamFormat, Grader, RubricScore } from './types.ts';

export function useLedger(): Evidence[] {
  return useCollection<Evidence>('evidence');
}

export function recordEvidence(e: Omit<Evidence, 'id' | 'date'> & { id?: string; date?: string }): Promise<Evidence> {
  const doc: Evidence = { ...e, id: e.id ?? newId('ev'), date: e.date ?? new Date().toISOString(), score: Math.max(0, Math.min(1, e.score)) };
  return records().save<Evidence>('evidence', doc);
}

/** An automatically graded recall answer. */
export function recordRecall(taskId: string, concepts: string[], correct: boolean, format: ExamFormat, extra: Partial<Evidence> = {}) {
  return recordEvidence({ kind: 'recall', grader: 'automatic', taskId, concepts, score: correct ? 1 : 0, format, ...extra });
}

/** Rubric-graded written work. `grader` is 'self' unless an AI Examiner graded it. */
export function recordGraded(p: {
  taskId: string; concepts: string[]; format: ExamFormat; kind: EvidenceKind; rubric: RubricScore[]; grader: Grader; via?: Evidence['via'];
  response: string; courseId?: string; examId?: string; note?: string; artefact?: Evidence['artefact'];
}) {
  const max = p.rubric.reduce((s, r) => s + r.max, 0) || 1;
  const pts = p.rubric.reduce((s, r) => s + Math.min(r.points, r.max), 0);
  return recordEvidence({ ...p, score: pts / max });
}

/**
 * File a laboratory artefact (a scenario, an analysis, an annotation set) as evidence of applied competency.
 * It enters the ledger as self-assessed; only an Examiner's grade lets it count towards level 4.
 */
export function submitArtefact(p: { collection: string; id: string; label: string; concepts: string[]; note?: string; score?: number }) {
  return recordEvidence({
    kind: 'lab-artefact', grader: 'self', concepts: p.concepts, score: p.score ?? 0.6,
    artefact: { collection: p.collection, id: p.id, label: p.label }, note: p.note,
  });
}
