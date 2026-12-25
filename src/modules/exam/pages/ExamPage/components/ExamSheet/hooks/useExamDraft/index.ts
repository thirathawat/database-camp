import { useState } from 'react';
import type { ExamDraft, ExamPlace } from 'modules/exam/types';
import draftStorage from 'modules/exam/utils/draftStorage';
import fitDraft from 'modules/exam/utils/fitDraft';
import type { UseExamDraftParams, UseExamDraftReturn } from './types';

/**
 * Holds the answers and the place of an exam, and keeps them in the tab.
 *
 * @example
 * ```ts
 * const { draft, changeDraft, moveTo } = useExamDraft({ exam, learnerId })
 * ```
 */
export default function useExamDraft({
  exam,
  learnerId,
}: UseExamDraftParams): UseExamDraftReturn {
  const owner = { learnerId, examId: exam.id };
  const { revision, questions } = exam;
  const [kept, setKept] = useState(() => draftStorage.load(owner));
  const [hasMoved, setMoved] = useState(false);
  const [openedRevision] = useState(revision);
  // The exam can get another revision while it is open.
  const draft = fitDraft({ questions, revision, draft: kept });

  const changeDraft = (changes: Partial<ExamDraft>) => {
    const changed = { ...draft, ...changes };
    draftStorage.save({ ...owner, draft: changed });
    setKept(changed);
  };
  const moveTo = (place: ExamPlace) => {
    setMoved(true);
    changeDraft({ place });
  };

  return {
    draft,
    shouldFocus: hasMoved || revision !== openedRevision,
    changeDraft,
    moveTo,
  };
}
