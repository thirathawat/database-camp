import { RefusalCode } from 'modules/api/constants';
import type { Problem } from 'modules/api/types';
import * as locales from 'modules/course/pages/ActivityPage/locales';

/** A code without a text here may or may not have been graded. */
export const REFUSAL_MESSAGE_MAPPER: Partial<Record<Problem['code'], string>> =
  {
    [RefusalCode.AnswerUnfit]: locales.EXERCISE_CHANGED,
    [RefusalCode.NotFound]: locales.EXERCISE_CHANGED,
    [RefusalCode.SubmissionGone]: locales.DIAGRAM_GONE,
  };
