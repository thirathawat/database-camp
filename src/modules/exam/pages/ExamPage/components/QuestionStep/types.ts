import type { Answer } from 'modules/api/types';
import type { CheckedQuestion } from 'modules/exam/utils/checkQuestions/types';
import type { QuestionNavigationProps } from 'modules/exam/pages/ExamPage/components/QuestionNavigation/types';

export interface QuestionStepProps extends QuestionNavigationProps {
  checked: CheckedQuestion;
  questionCount: number;
  /** The learner moved here, or the exam changed, so the focus follows. */
  shouldFocus: boolean;
  /** While the exam is being sent. */
  isDisabled: boolean;
  onAnswerChange: (answer: Answer) => void;
}
