import type { ExamKind } from 'modules/api/constants';
import type { Problem } from 'modules/api/types';
import type { CheckedQuestion } from 'modules/exam/utils/checkQuestions/types';

export interface ReviewStepProps {
  checked: CheckedQuestion[];
  kind: ExamKind;
  isSending: boolean;
  /** The learner moved here, or the exam changed, so the focus follows. */
  shouldFocus: boolean;
  /** Why the last sending failed. */
  problem?: Problem;
  isReloadFailed: boolean;
  /** Whether the changed questions are being loaded. */
  isReloading: boolean;
  onOpenQuestion: (questionId: string) => void;
  onSubmit: () => void;
  onReload: () => void;
}
