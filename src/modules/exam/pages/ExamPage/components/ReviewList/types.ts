import type { CheckedQuestion } from 'modules/exam/utils/checkQuestions/types';

export interface ReviewListProps {
  /** The questions whose answers are not complete, in the order of the exam. */
  checked: CheckedQuestion[];
  onOpenQuestion: (questionId: string) => void;
}
