import { createContext, useContext } from 'react';
import type { Session } from 'modules/api/types';

/**
 * Holds who is using the app. `SessionProvider` supplies it.
 *
 * @example
 * ```tsx
 * <SessionContext value={{ status: SessionStatus.SignedIn, account }}>
 * ```
 */
const SessionContext = createContext<Session | undefined>(undefined);

export default SessionContext;

/**
 * Reads who is using the app.
 *
 * @returns The value of the nearest provider
 * @throws When no `SessionProvider` is above the component
 *
 * @example
 * ```tsx
 * const session = useSessionContext()
 * ```
 */
export function useSessionContext(): Session {
  const session = useContext(SessionContext);
  if (!session) {
    throw new Error('the session needs a SessionProvider above it');
  }
  return session;
}
