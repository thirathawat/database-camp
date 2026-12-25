import { useState } from 'react';
import submitAnswer from 'modules/api/services/submitAnswer';
import type { Answer } from 'modules/api/types';
import { RequestKind } from 'modules/course/constants';
import { FeedbackKind } from 'modules/course/pages/ActivityPage/constants';
import type { Feedback } from 'modules/course/pages/ActivityPage/types';
import { AnswerStatus } from 'modules/exercise/constants';
import checkAnswer from 'modules/exercise/utils/checkAnswer';
import focusProblem from 'modules/exercise/utils/focusProblem';
import type {
  UseAnswerSubmissionParams,
  UseAnswerSubmissionReturn,
} from './types';

/**
 * Checks an answer, has it graded and keeps what the learner is told about it.
 *
 * @example
 * ```ts
 * const { feedback, submit } = useAnswerSubmission(params)
 * await submit(answer)
 * ```
 */
export default function useAnswerSubmission({
  activityId,
  exercise,
  fieldId,
  requests,
  onRight,
  onRefusal,
}: UseAnswerSubmissionParams): UseAnswerSubmissionReturn {
  const [feedback, setFeedback] = useState<Feedback>();

  const grade = async (answer: Answer) => {
    setFeedback(undefined);
    const { isCorrect, pointsEarned } = await submitAnswer({
      activityId,
      answer,
    });
    if (!isCorrect) {
      setFeedback({ kind: FeedbackKind.Wrong });
      return;
    }
    setFeedback({ kind: FeedbackKind.Right, pointsEarned });
    onRight();
  };

  const submit = async (answer: Answer) => {
    const { status, problems } = checkAnswer({ exercise, answer });
    if (status !== AnswerStatus.Complete) {
      setFeedback({ kind: FeedbackKind.Incomplete, problems });
      const [first] = problems;
      if (first) {
        focusProblem({ id: fieldId, problem: first });
      }
      return;
    }
    const problem = await requests.sendAs(RequestKind.Answer, () =>
      grade(answer),
    );
    if (problem) {
      setFeedback({ kind: FeedbackKind.Refused, code: problem.code });
      onRefusal(problem.code);
    }
  };

  return { feedback, submit, clearFeedback: () => setFeedback(undefined) };
}
