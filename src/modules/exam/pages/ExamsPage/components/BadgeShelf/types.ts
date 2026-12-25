import type { ExamSummary } from 'modules/api/types';

export interface BadgeShelfProps {
  /** Every published exam. */
  exams: ExamSummary[];
  /** Whose profile has every badge. */
  learnerId: string;
}
