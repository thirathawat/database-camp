import type { Hint, Problem } from 'modules/api/types';
import type { ExclusiveRequest } from 'modules/course/hooks/useExclusiveRequest/types';

export interface HintListProps {
  activityId: string;
  /** The hints in the order they are opened in. */
  hints: Hint[];
  requests: ExclusiveRequest;
  /** The server did not open a hint, or did not reply. */
  onRefusal: (code: Problem['code']) => void;
}
