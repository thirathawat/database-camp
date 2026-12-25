import type { Exam, Problem } from 'modules/api/types';
import type { ExamDraft } from 'modules/exam/types';
import type { CheckedQuestion } from 'modules/exam/utils/checkQuestions/types';

export interface UseSubmitExamParams {
  exam: Exam;
  learnerId: string;
  /** Every question of the exam with the answer to it. */
  checked: CheckedQuestion[];
  /** Of an earlier try that has no known result. */
  attemptId?: string;
  changeDraft: (changes: Partial<ExamDraft>) => void;
}

/** What the last try sent. */
export interface SentAnswers {
  revision: number;
  checked: CheckedQuestion[];
  /** Of the try before, still said while this one is on its way. */
  keptProblem?: Problem;
}

export interface UseSubmitExamReturn {
  isSending: boolean;
  /**
   * Why the last try failed, while that is about what is there now. One that
   * offers to send again stays while the next try is on its way.
   */
  problem?: Problem;
  submit: () => void;
}
