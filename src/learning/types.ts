/** Shared vocabulary of the learning system: evidence, exam formats, competency levels. */

export const EXAM_FORMATS = [
  'multiple-choice', 'short-answer', 'conceptual-explanation', 'tactical-scenario', 'diagram-interpretation',
  'video-analysis', 'statistical-interpretation', 'literature-critique', 'research-assignment', 'oral-examination',
  'evidence-classification',
] as const;
export type ExamFormat = (typeof EXAM_FORMATS)[number];

export const FORMAT_LABEL: Record<ExamFormat, string> = {
  'multiple-choice': 'Multiple choice',
  'short-answer': 'Short answer',
  'conceptual-explanation': 'Conceptual explanation',
  'tactical-scenario': 'Tactical scenario',
  'diagram-interpretation': 'Diagram interpretation',
  'video-analysis': 'Video-based analysis',
  'statistical-interpretation': 'Statistical interpretation',
  'literature-critique': 'Literature critique',
  'research-assignment': 'Research assignment',
  'oral-examination': 'Oral-style examination',
  'evidence-classification': 'Evidence classification',
};

/** What a piece of evidence demonstrates. Automatic grading can only ever demonstrate recall. */
export type EvidenceKind = 'recall' | 'explanation' | 'analysis' | 'lab-artefact' | 'critique' | 'research-paper';
export type Grader = 'automatic' | 'ai-examiner' | 'self';

export const GRADER_LABEL: Record<Grader, string> = {
  automatic: 'Automatic',
  'ai-examiner': 'AI Examiner',
  self: 'Self-assessed',
};

/** The grader of a piece of evidence, saying when an Examiner's reply was pasted in by hand. */
export const graderLabel = (e: { grader: Grader; via?: 'adapter' | 'pasted' }) =>
  e.grader === 'ai-examiner' && e.via === 'pasted' ? 'Examiner, pasted reply' : GRADER_LABEL[e.grader];

export interface RubricScore { criterion: string; points: number; max: number; comment?: string }

export interface Evidence {
  id: string;
  date: string;               // ISO timestamp
  kind: EvidenceKind;
  concepts: string[];
  score: number;              // 0..1
  grader: Grader;
  /** how an Examiner's grade arrived: through a connected adapter, or a reply the student pasted in by hand */
  via?: 'adapter' | 'pasted';
  taskId?: string;
  format?: ExamFormat;
  courseId?: string;
  examId?: string;
  response?: string;          // the student's written answer, kept as the artefact
  rubric?: RubricScore[];
  artefact?: { collection: string; id: string; label: string };
  note?: string;
}

export type Level = 0 | 1 | 2 | 3 | 4 | 5;
export const LEVEL_LABEL: Record<Level, string> = {
  0: 'Not introduced',
  1: 'Terminology understood',
  2: 'Can explain',
  3: 'Can independently analyze',
  4: 'Can independently apply',
  5: 'Can critically evaluate and originate',
};

/** The kind of evidence an open (rubric-graded) task of a given format produces. */
export function kindForFormat(format: ExamFormat, grading: 'auto' | 'rubric'): EvidenceKind {
  if (grading === 'auto') return 'recall';
  switch (format) {
    case 'multiple-choice':
    case 'short-answer': return 'recall';
    case 'conceptual-explanation':
    case 'oral-examination':
    case 'evidence-classification': return 'explanation';
    case 'tactical-scenario':
    case 'diagram-interpretation':
    case 'video-analysis':
    case 'statistical-interpretation': return 'analysis';
    case 'literature-critique': return 'critique';
    case 'research-assignment': return 'research-paper';
  }
}
