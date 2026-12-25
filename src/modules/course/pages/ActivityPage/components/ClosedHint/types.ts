import type { Problem } from 'modules/api/types';
import type { RequestKind } from 'modules/course/constants';

export interface ClosedHintProps {
  /** Its place among the hints, counted from 1. */
  number: number;
  cost: number;
  /** The points the learner has now. */
  points: number;
  onOpen: () => void;
  /** Why the last try to open it failed. */
  failureCode?: Problem['code'];
  /** What is under way, during which the hint cannot be opened. */
  pendingKind?: RequestKind;
}
