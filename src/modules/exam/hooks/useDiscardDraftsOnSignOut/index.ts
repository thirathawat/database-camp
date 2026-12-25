import { useEffect } from 'react';
import { SessionStatus } from 'modules/api/constants';
import { useSessionContext } from 'modules/api/contexts/SessionContext';
import draftStorage from 'modules/exam/utils/draftStorage';

/**
 * Removes the exam answers of the tab when a person signs out on purpose. It
 * has to stay mounted on every page, inside the session.
 *
 * @example
 * ```ts
 * useDiscardDraftsOnSignOut()
 * ```
 */
export default function useDiscardDraftsOnSignOut(): void {
  const session = useSessionContext();
  const isSignedOutHere =
    session.status === SessionStatus.SignedOut && session.wasDeliberate;

  useEffect(() => {
    if (isSignedOutHere) {
      draftStorage.removeAll();
    }
  }, [isSignedOutHere]);
}
