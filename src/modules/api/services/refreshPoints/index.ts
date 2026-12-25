import { SessionChangeKind } from 'modules/api/constants';
import fetchAccount from 'modules/api/services/fetchAccount';
import sessionChannel from 'modules/api/utils/sessionChannel';

/**
 * Asks for the points again and tells the session, for when the server knows of
 * spending that this tab does not.
 *
 * @throws {ApiError} When the account could not be loaded
 *
 * @example
 * ```ts
 * await refreshPoints()
 * ```
 */
export default async function refreshPoints(): Promise<void> {
  const publishReply = sessionChannel.bindPublisher();
  const { points } = await fetchAccount();
  publishReply({
    kind: SessionChangeKind.AccountChanged,
    changes: { points },
  });
}
