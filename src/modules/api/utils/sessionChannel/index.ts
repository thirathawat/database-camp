import { SessionChangeKind } from 'modules/api/constants';
import type { SessionChange } from 'modules/api/types';

const listeners = new Set<(change: SessionChange) => void>();

/** How many sign-ins and sign-outs there have been. */
let sessionNumber = 0;

/**
 * Carries what requests learn about the account to the session, wherever the
 * request was made.
 *
 * @example
 * ```ts
 * const unsubscribe = sessionChannel.subscribe(handleChange)
 * ```
 */
const sessionChannel = {
  publish(change: SessionChange): void {
    if (
      change.kind === SessionChangeKind.SignedIn ||
      change.kind === SessionChangeKind.SignedOut
    ) {
      sessionNumber += 1;
    }
    listeners.forEach((listener) => listener(change));
  },

  /**
   * Call when a request is sent, for what its reply says about the account.
   *
   * @returns Publishes a change, unless someone signed in or out since
   */
  bindPublisher(): (change: SessionChange) => void {
    const sentIn = sessionNumber;
    return (change) => {
      if (sentIn === sessionNumber) {
        sessionChannel.publish(change);
      }
    };
  },

  subscribe(listener: (change: SessionChange) => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};

export default sessionChannel;
