import type { Activity, Problem, Submission } from 'modules/api/types';
import type { ExclusiveRequest } from 'modules/course/hooks/useExclusiveRequest/types';

export interface AnswerFormProps {
  lessonId: string;
  activity: Activity;
  requests: ExclusiveRequest;
  onRight: () => void;
  /** The server did not grade the answer. */
  onRefusal: (code: Problem['code']) => void;
  /** The learner changed the answer or sent it. */
  onNewAnswer: () => void;
  /** The diagram under review; only a peer review has one. */
  submission?: Submission;
}
