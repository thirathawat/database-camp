import type { Exam } from 'modules/api/types';
import type { ExamDraft, ExamPlace } from 'modules/exam/types';

export interface UseExamDraftParams {
  /** As it is now; what was kept is fitted to it. */
  exam: Exam;
  learnerId: string;
}

export interface UseExamDraftReturn {
  /** What was kept, fitted to the exam when that has another revision. */
  draft: ExamDraft;
  /**
   * What shows now takes the focus: the learner has moved within the exam, or
   * the exam has changed since it was opened.
   */
  shouldFocus: boolean;
  changeDraft: (changes: Partial<ExamDraft>) => void;
  /** Goes to another place of the exam. */
  moveTo: (place: ExamPlace) => void;
}
