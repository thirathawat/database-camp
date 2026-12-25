import SessionContext from 'modules/api/contexts/SessionContext';
import useSessionState from './hooks/useSessionState';
import type { SessionProviderProps } from './types';

/** Loads the account once and gives everything inside it the session. */
export default function SessionProvider({ children }: SessionProviderProps) {
  const session = useSessionState();

  return <SessionContext value={session}>{children}</SessionContext>;
}
