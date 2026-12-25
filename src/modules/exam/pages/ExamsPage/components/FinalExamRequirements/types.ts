import type { ExamSummary } from 'modules/api/types';

export interface FinalExamRequirementsProps {
  /** Every published exam; a closed final exam is among them. */
  exams: ExamSummary[];
}
