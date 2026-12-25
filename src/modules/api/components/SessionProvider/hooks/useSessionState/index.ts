import { useEffect, useState } from 'react';
import { SessionChangeKind, SessionStatus } from 'modules/api/constants';
import fetchAccount from 'modules/api/services/fetchAccount';
import type { Account, Session, SessionChange } from 'modules/api/types';
import applySessionChange from 'modules/api/utils/applySessionChange';
import sessionChannel from 'modules/api/utils/sessionChannel';
import { LOADING } from './constants';

/**
 * Loads the account and follows what requests learn about it afterwards.
 *
 * @example
 * ```ts
 * const session = useSessionState()
 * ```
 */
export default function useSessionState(): Session {
  const [session, setSession] = useState<Session>(LOADING);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const handleRetry = () => {
      setSession(LOADING);
      setRetryCount((count) => count + 1);
    };
    const handleChange = (change: SessionChange) => {
      // NOTE: A sign in or out is newer than the account being loaded.
      if (change.kind !== SessionChangeKind.AccountChanged) {
        controller.abort();
      }
      setSession((current) => applySessionChange(current, change));
    };
    const handleAccount = (account: Account) => {
      if (!controller.signal.aborted) {
        setSession({ status: SessionStatus.SignedIn, account });
      }
    };
    const handleFailure = () => {
      if (!controller.signal.aborted) {
        setSession({ status: SessionStatus.Failed, retry: handleRetry });
      }
    };
    const unsubscribe = sessionChannel.subscribe(handleChange);
    fetchAccount({ signal: controller.signal }).then(
      handleAccount,
      handleFailure,
    );
    return () => {
      unsubscribe();
      controller.abort();
    };
  }, [retryCount]);

  return session;
}
