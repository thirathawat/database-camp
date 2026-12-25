import type { AttemptAnswer } from 'modules/api/types';

export interface SubmitAttemptParams {
  examId: string;
  /** Made by the client before the first try. */
  attemptId: string;
  /** Of the exam as it was loaded. */
  revision: number;
  /** An unanswered question is left out. */
  answers: AttemptAnswer[];
}
