import type { ReactNode } from 'react';
import type { DraftOwner } from 'modules/exam/types';

export interface SavedResultGateProps extends DraftOwner {
  /** The exam, for when there is no result to show. */
  children: ReactNode;
}
