import { useState } from 'react';
import createAnswer from 'modules/exercise/utils/createAnswer';
import fitAnswer from 'modules/exercise/utils/fitAnswer';
import type { UseDraftAnswerParams, UseDraftAnswerReturn } from './types';

/**
 * Keeps the answer of the learner. A changed exercise keeps what `fitAnswer`
 * keeps of it, and another diagram to review starts over.
 */
export default function useDraftAnswer({
  exercise,
  submissionId = '',
}: UseDraftAnswerParams): UseDraftAnswerReturn {
  const [draft, setDraft] = useState(() => ({
    exercise,
    submissionId,
    answer: createAnswer({ exercise, submissionId }),
  }));

  // NOTE: Changed while rendering, so an answer that does not fit is never shown.
  if (draft.exercise !== exercise || draft.submissionId !== submissionId) {
    const answer =
      draft.submissionId === submissionId
        ? fitAnswer({ exercise, answer: draft.answer })
        : createAnswer({ exercise, submissionId });
    setDraft({ exercise, submissionId, answer });
  }

  return [
    draft.answer,
    (answer) => setDraft((current) => ({ ...current, answer })),
  ];
}
