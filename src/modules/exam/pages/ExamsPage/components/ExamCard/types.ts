import type { ExamSummary } from 'modules/api/types';

export interface ExamCardProps {
  /** An exam that is open to the learner. */
  exam: ExamSummary;
}
