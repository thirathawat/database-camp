import type { Question } from 'modules/api/types';
import type { ExamDraft, ExamPlace } from 'modules/exam/types';

export interface FitDraftParams {
  /** Of the exam as it is now. */
  questions: Question[];
  /** Of the exam as it is now. */
  revision: number;
  /** What was kept; without one the exam has not been started. */
  draft?: ExamDraft;
}

export interface FitPlaceParams {
  questions: Question[];
  place: ExamPlace;
}
