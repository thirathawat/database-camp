import type { Activity, Lesson, Problem } from 'modules/api/types';
import type { RequestKind } from 'modules/course/constants';
import type { ExclusiveRequest } from 'modules/course/hooks/useExclusiveRequest/types';

export interface ActivityViewProps {
  lesson: Lesson;
  /** One of the activities of the lesson. */
  activity: Activity;
  requests: ExclusiveRequest;
  /** Loads the lesson again. */
  onReload: () => void;
  /** A request was refused, as the server no longer has the activity. */
  onActivityGone: (requestKind: RequestKind) => void;
  /** Whether the lesson is being loaded again. */
  isReloading: boolean;
  /** Why loading the lesson again failed. */
  reloadProblem?: Problem;
}
