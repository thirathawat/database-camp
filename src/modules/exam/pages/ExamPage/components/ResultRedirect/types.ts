import type { DraftOwner } from 'modules/exam/types';

export interface ResultRedirectProps extends DraftOwner {
  /** Of the result that is known to be saved. */
  attemptId: string;
}
