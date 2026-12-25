import type { Answer, Exercise, Problem } from 'modules/api/types';
import type { ExclusiveRequest } from 'modules/course/hooks/useExclusiveRequest/types';
import type { Feedback } from 'modules/course/pages/ActivityPage/types';

export interface UseAnswerSubmissionParams {
  activityId: string;
  exercise: Exercise;
  /** The id of the exercise's field, to move to an incomplete part. */
  fieldId: string;
  requests: ExclusiveRequest;
  onRight: () => void;
  /** The server did not grade the answer. */
  onRefusal: (code: Problem['code']) => void;
}

export interface UseAnswerSubmissionReturn {
  feedback?: Feedback;
  submit: (answer: Answer) => Promise<void>;
  clearFeedback: () => void;
}
