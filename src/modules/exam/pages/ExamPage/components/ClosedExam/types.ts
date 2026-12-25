import type { DraftOwner } from 'modules/exam/types';

export interface ClosedExamProps extends DraftOwner {
  /** The server refused the answers that the learner sent, so they were not counted. */
  wasRefused: boolean;
  /** The page had failed before, so the focus comes to the title once it is there. */
  shouldFocusTitle?: boolean;
}
