import type { Problem } from 'modules/api/types';

export interface UseRequestReturn {
  isSending: boolean;
  /** Why the last request failed. */
  problem?: Problem;
  /**
   * Sends one request at a time: while one is on its way, another call gets the
   * outcome of that one.
   *
   * @returns Why it failed, or nothing when it succeeded
   */
  send: (request: () => Promise<unknown>) => Promise<Problem | undefined>;
}
