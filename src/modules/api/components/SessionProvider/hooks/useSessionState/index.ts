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
    const showFailure = (isRetrying: boolean) =>
      setSession({
        status: SessionStatus.Failed,
        retry: handleRetry,
        isRetrying,
      });
    // NOTE: The failure stays meanwhile, and with it the button that was pressed.
    const handleRetry = () => {
      showFailure(true);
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
        showFailure(false);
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
