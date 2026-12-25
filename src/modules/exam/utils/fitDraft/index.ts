import { ExamStage } from 'modules/exam/constants';
import type { ExamDraft, ExamPlace } from 'modules/exam/types';
import fitAnswer from 'modules/exercise/utils/fitAnswer';
import { NOT_STARTED } from './constants';
import type { FitDraftParams, FitPlaceParams } from './types';

/**
 * Fits what was kept to the exam, when it was kept for another revision. Parts
 * and questions that no longer fit are dropped. A draft of this revision stays
 * as it is, so that an answer still to be corrected is not lost.
 *
 * @example
 * ```ts
 * const draft = fitDraft({ questions, revision, draft: stored })
 * ```
 */
export default function fitDraft({
  questions,
  revision,
  draft,
}: FitDraftParams): ExamDraft {
  if (!draft) {
    return { ...NOT_STARTED, revision };
  }
  if (draft.revision === revision) {
    return draft;
  }
  const answers = questions.flatMap(({ id, exercise }) => {
    const answer = draft.answers[id];
    return answer ? [[id, fitAnswer({ exercise, answer })] as const] : [];
  });

  return {
    ...draft,
    revision,
    place: fitPlace({ questions, place: draft.place }),
    answers: Object.fromEntries(answers),
  };
}

function fitPlace({ questions, place }: FitPlaceParams): ExamPlace {
  if (
    place.stage !== ExamStage.Question ||
    questions.some((question) => question.id === place.questionId)
  ) {
    return place;
  }
  const [first] = questions;
  return first
    ? { stage: ExamStage.Question, questionId: first.id }
    : { stage: ExamStage.Review };
}
