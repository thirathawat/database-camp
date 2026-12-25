import type { Problem } from 'modules/api/types';
import type { CheckedQuestion } from 'modules/exam/utils/checkQuestions/types';

export interface SendProblemProps {
  /** Why sending the exam failed. */
  problem: Problem;
  /** Every question of the exam with the answer to it. */
  checked: CheckedQuestion[];
  /** Whether the exam is being sent again. */
  isSending: boolean;
  /** Loading the changed questions failed. */
  isReloadFailed: boolean;
  /** Whether the changed questions are being loaded. */
  isReloading: boolean;
  onRetry: () => void;
  onOpenQuestion: (questionId: string) => void;
  onReload: () => void;
}
