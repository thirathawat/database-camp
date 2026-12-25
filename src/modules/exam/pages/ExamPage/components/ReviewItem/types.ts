import type { CheckedQuestion } from 'modules/exam/utils/checkQuestions/types';

export interface ReviewItemProps {
  /** A question whose answer is not complete. */
  checked: CheckedQuestion;
  onOpenQuestion: (questionId: string) => void;
}
