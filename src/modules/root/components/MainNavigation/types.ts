import type { Account } from 'modules/api/types';

export interface MainNavigationProps {
  /** Whose profile and pages it leads to. */
  account: Pick<Account, 'id' | 'role'>;
}
