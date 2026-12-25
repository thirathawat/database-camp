import type { Exam } from 'modules/api/types';

export interface ExamSheetProps {
  exam: Exam;
  learnerId: string;
  /** Loading the changed questions failed. */
  isReloadFailed: boolean;
  /** Whether the changed questions are being loaded. */
  isReloading: boolean;
  onReload: () => void;
  /** The page had failed before, so the focus comes to the title of the exam. */
  shouldFocusTitle: boolean;
}
