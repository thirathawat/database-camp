import { ExerciseKind } from 'modules/api/constants';
import { AnswerStatus } from 'modules/exercise/constants';
import { CONTROL_KEY } from 'modules/exercise/keys';
import { NOTHING_ADDED, OTHER_KIND } from 'modules/exercise/locales';
import type { AnswerCheck } from 'modules/exercise/types';
import createAnswer from 'modules/exercise/utils/createAnswer';
import findProblems from 'modules/exercise/utils/findProblems';
import type { CheckAnswerParams } from './types';

/**
 * Checks an answer before it is sent. It needs no component, so that a page can
 * check questions that are not on screen.
 *
 * @param params - The exercise and the answer to it
 * @returns How far the answer is and what keeps it from being complete
 *
 * @example
 * ```ts
 * const { status, problems } = checkAnswer({ exercise, answer })
 * ```
 */
export default function checkAnswer({
  exercise,
  answer,
}: CheckAnswerParams): AnswerCheck {
  const control = CONTROL_KEY.whole;
  const found = findProblems({ exercise, answer });
  if (!found) {
    const problems = [{ control, message: OTHER_KIND }];
    return { status: AnswerStatus.Unfit, problems };
  }
  const problems = [...found.unfit, ...found.empty];
  if (found.unfit.length > 0) {
    return { status: AnswerStatus.Unfit, problems };
  }
  const submissionId =
    answer.kind === ExerciseKind.PeerReview ? answer.submissionId : '';
  const isUntouched =
    JSON.stringify(answer) ===
    JSON.stringify(createAnswer({ exercise, submissionId }));
  if (isUntouched) {
    return {
      status: AnswerStatus.Unanswered,
      problems: problems.length
        ? problems
        : [{ control, message: NOTHING_ADDED }],
    };
  }
  return {
    status: problems.length ? AnswerStatus.Partial : AnswerStatus.Complete,
    problems,
  };
}
