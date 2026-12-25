import { SessionChangeKind, SessionStatus } from 'modules/api/constants';
import type { Session, SessionChange } from 'modules/api/types';

/**
 * What the session becomes after a change that a request learned about.
 *
 * @returns The same session when the change does not concern it
 *
 * @example
 * ```ts
 * setSession((session) => applySessionChange(session, change))
 * ```
 */
export default function applySessionChange(
  session: Session,
  change: SessionChange,
): Session {
  switch (change.kind) {
    case SessionChangeKind.SignedIn:
      return { status: SessionStatus.SignedIn, account: change.account };
    case SessionChangeKind.SignedOut:
      return { status: SessionStatus.SignedOut, wasDeliberate: true };
    case SessionChangeKind.Ended:
      return session.status === SessionStatus.SignedOut
        ? session
        : { status: SessionStatus.SignedOut, wasDeliberate: false };
    case SessionChangeKind.AccountChanged:
      return session.status === SessionStatus.SignedIn
        ? { ...session, account: { ...session.account, ...change.changes } }
        : session;
  }
}
