import { SessionChangeKind } from 'modules/api/constants';
import sendRequest from 'modules/api/utils/sendRequest';
import sessionChannel from 'modules/api/utils/sessionChannel';

/**
 * Signs out. The session stays signed in unless the server confirms.
 *
 * @throws {ApiError} When the server does not confirm
 *
 * @example
 * ```ts
 * await signOut()
 * ```
 */
export default async function signOut(): Promise<void> {
  const publishReply = sessionChannel.bindPublisher();
  await sendRequest({ method: 'DELETE', path: '/session' });
  publishReply({ kind: SessionChangeKind.SignedOut });
}
