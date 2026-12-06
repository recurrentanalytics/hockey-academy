/**
 * The Academy's academic content is typed data, not prose files:
 * lessons are sequences of blocks, every claim carries an evidence class, every task a rubric.
 * `validate.ts` (run by the test suite) enforces the integrity rules.
 */
import type { EvidenceClass } from '../ui/index.tsx';
import type { ExamFormat } from '../learning/types.ts';
import type { Standard } from '../rink/rulebook.ts';

/* ---------- institution ---------- */
export type DepartmentId = 'skills' | 'tactics' | 'intelligence' | 'science' | 'analytics' | 'coaching' | 'studies';
export interface Department { id: DepartmentId; numeral: string; prefix: string; name: string; aim: string; subjects: string[] }
export interface Phase { id: number; title: string; aim: string }

export type LessonMode = 'lecture' | 'seminar' | 'laboratory' | 'research';
export const MODE_LABEL: Record<LessonMode | 'examination', string> = {
  lecture: 'Lecture', seminar: 'Seminar', laboratory: 'Laboratory', examination: 'Examination', research: 'Research',
};

export interface Course {
  id: string;                 // kebab-case, also the folder name
  code: string;               // e.g. "HST 101"
  title: string;
  department: DepartmentId;
  phase: number;              // 1–8
  status: 'open' | 'in-preparation';
  description: string;
  outcomes: string[];
  prerequisites: string[];    // course ids
  lessons: string[];          // lesson ids in teaching order (open courses)
  examTaskIds: string[];      // the course examination: cumulative, mixed formats
  /** the optional independent investigation that closes the course */
  research?: { question: string; brief: string; taskId?: string };
  crossLinks?: string[];      // course ids in other departments
}

/* ---------- lessons ---------- */
export interface Lesson {
  id: string;
  courseId: string;
  mode: LessonMode;
  title: string;
  minutes: number;
  summary: string;
  concepts: string[];
  blocks: Block[];
}

/**
 * Inline markup allowed in `text` fields: **bold**, *italic*, `code`,
 * [[concept-id]] or [[concept-id|shown text]] for a link into the Atlas.
 */
export type Block =
  | { type: 'heading'; text: string }
  | { type: 'prose'; text: string }
  | { type: 'claim'; cls: EvidenceClass; text: string; sources?: string[]; rules?: string[]; note?: string }
  | { type: 'figure'; figure: FigureSpec; caption: string; cls?: EvidenceClass }
  | { type: 'table'; caption: string; head: string[]; rows: string[][]; cls?: EvidenceClass; sources?: string[]; rules?: string[] }
  | { type: 'quote'; text: string; source: string; locator?: string }
  /** a displayed formula in plain notation (Unicode, no TeX), with what its symbols stand for */
  | { type: 'formula'; text: string; where?: string; cls?: EvidenceClass; sources?: string[]; rules?: string[] }
  | { type: 'task'; taskId: string }
  | { type: 'lab'; lab: string; params?: Record<string, string>; title: string; brief: string }
  /** seminar material: one question, competing positions, each with its evidence class */
  | { type: 'positions'; question: string; positions: { label: string; argument: string; cls: EvidenceClass; sources?: string[]; rules?: string[] }[]; prompt?: string };

export type RinkDiagram =
  | 'surface'        // the bare sheet with its markings
  | 'zones'          // the three zones named for one team
  | 'lines'          // goal lines, blue lines, centre line labelled
  | 'faceoff'        // the nine spots and five circles
  | 'dimensions'     // principal dimensions annotated from the rulebook
  | 'crease'         // goal, crease and restricted area in close-up
  | 'compare'        // NHL and IIHF sheets overlaid
  | 'offside'        // an entry: onside and offside positions
  | 'icing'          // the icing line of flight and the race
  | 'positions'      // six players at a centre-ice face-off
  | 'ice-geography'; // slot, points, half-walls, corners, house

export type FigureSpec =
  | { kind: 'rink'; diagram: RinkDiagram; standard?: Standard }
  | { kind: 'scenario'; scenarioId: string; frame?: number; overlay?: 'none' | 'control' | 'lanes' };

/* ---------- tasks ---------- */
export interface RubricCriterion {
  id: string;
  criterion: string;          // what is assessed
  max: number;                // points
  full: string;               // what earns full marks
  partial?: string;           // what earns part marks
}

interface TaskBase {
  id: string;
  format: ExamFormat;
  concepts: string[];
  /** the competency level this task can provide evidence for */
  level: 1 | 2 | 3 | 4 | 5;
  prompt: string;
  figure?: FigureSpec;
  sources?: string[];
  rules?: string[];
}
export interface ChoiceTask extends TaskBase {
  grading: 'auto'; kind: 'choice'; choices: string[];
  /** the right choice (for a multiple-answer item: the first of `answers`) */
  answer: number;
  /** multiple-answer item: the set of choices that must be ticked, all of them and only them */
  answers?: number[];
  /** other choices that are also marked right (an evidence classification where two classes are defensible) */
  alsoAccept?: number[];
  explanation: string;
}
export interface ShortTask extends TaskBase {
  grading: 'auto'; kind: 'short';
  /** accepted answers, compared after normalisation (case, spaces, punctuation) */
  accept?: string[];
  /** or a number with a tolerance */
  numeric?: { value: number; tolerance: number; unit?: string };
  explanation: string;
}
export interface OpenTask extends TaskBase {
  grading: 'rubric'; kind: 'open';
  rubric: RubricCriterion[];
  /** Grounding for the Examiner: the points a strong answer makes, with source/rule ids. Shown to the student only after grading. */
  examinerNotes: string;
  minWords?: number;
  /** for applied tasks: the laboratory in which the artefact is produced */
  lab?: string;
}
export type Task = ChoiceTask | ShortTask | OpenTask;

/* ---------- atlas ---------- */
export type RelationType = 'prerequisite-of' | 'counters' | 'instance-of' | 'measured-by' | 'evidenced-by' | 'related-to';
export const RELATION_LABEL: Record<RelationType, [string, string]> = {
  // [label from this concept, label seen from the target]
  'prerequisite-of': ['is a prerequisite of', 'builds on'],
  counters: ['counters', 'is countered by'],
  'instance-of': ['is a kind of', 'has the kind'],
  'measured-by': ['is measured by', 'measures'],
  'evidenced-by': ['is evidenced by', 'is evidence for'],
  'related-to': ['relates to', 'relates to'],
};
export interface Concept {
  id: string;
  name: string;
  /** German equivalent used in German-language hockey writing, where one is established */
  de?: string;
  /** true when no established German term is known to the Academy and `de` is its own rendering */
  deCoined?: boolean;
  department: DepartmentId;
  definition: string;
  cls: EvidenceClass;         // what kind of knowledge the definition is
  sources?: string[];
  rules?: string[];
  relations: { type: RelationType; to: string }[];
}

/* ---------- library ---------- */
export interface Reference {
  id: string;
  status: 'verified' | 'corrected' | 'not_found';
  type: string;
  authors: string[];
  year: number | null;
  title: string;
  venue: string;
  volume?: string; issue?: string; pages?: string;
  doi?: string; url?: string;
  abstractRead?: boolean;
  accessLevel?: string;
  finding?: string;
  measured?: { quantity: string; value: string; population?: string; sample?: string; quote?: string }[];
  correctionNote?: string;
  accessNote?: string;
  verifiedVia?: string[];
  topics?: string[];
}
export interface RuleFact {
  id: string;
  kind: 'regulation' | 'history';
  league: string;
  edition: string;
  rule: string;
  subject: string;
  value?: number; unit?: string;
  statement: string;
  quote?: string;
  url?: string;
  status: 'verified' | 'not_found';
  note?: string;
}
