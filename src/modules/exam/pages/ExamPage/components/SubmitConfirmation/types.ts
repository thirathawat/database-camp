import type { ExamKind } from 'modules/api/constants';

export interface SubmitConfirmationProps {
  kind: ExamKind;
  /** How many answers are not complete. */
  incompleteCount: number;
  onConfirm: () => void;
  onClose: () => void;
}
