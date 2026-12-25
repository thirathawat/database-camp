import { useSyncExternalStore } from 'react';
import { SessionChangeKind } from 'modules/api/constants';
import getProblem from 'modules/api/utils/getProblem';
import sessionChannel from 'modules/api/utils/sessionChannel';
import type { ExclusiveRequest, PendingRequest } from './types';

/** The request under way in this tab, which outlives the page that sent it. */
let pending: PendingRequest | undefined;

const listeners = new Set<() => void>();

const setPending = (next?: PendingRequest) => {
  pending = next;
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const getPending = () => pending;

/**
 * Keeps the requests that change the points one after another, because the
 * session takes the points of whichever reply comes last.
 *
 * @example
 * ```ts
 * const { pendingKind, sendAs } = useExclusiveRequest()
 * await sendAs(RequestKind.Hint, () => openHint(hint))
 * ```
 */
export default function useExclusiveRequest(): ExclusiveRequest {
  const pendingRequest = useSyncExternalStore(subscribe, getPending);

  const sendAs: ExclusiveRequest['sendAs'] = async (kind, request) => {
    if (pending) {
      return undefined;
    }
    const sent = { kind };
    setPending(sent);
    // NOTE: Signing in or out drops the points of the reply, so none waits for it.
    const unsubscribe = sessionChannel.subscribe((change) => {
      if (change.kind !== SessionChangeKind.AccountChanged) {
        setPending(undefined);
      }
    });
    try {
      await request();
      return undefined;
    } catch (error) {
      return getProblem(error);
    } finally {
      unsubscribe();
      // NOTE: After a sign-out, this may be another request's turn.
      if (pending === sent) {
        setPending(undefined);
      }
    }
  };

  return { pendingKind: pendingRequest?.kind, pendingRequest, sendAs };
}
