import { ACCOUNT_SCHEMA, SessionChangeKind } from 'modules/api/constants';
import type { Account } from 'modules/api/types';
import sendRequest from 'modules/api/utils/sendRequest';
import sessionChannel from 'modules/api/utils/sessionChannel';
import type { ResetPasswordParams } from './types';

/**
 * Sets a new password with a reset link and signs in.
 *
 * @throws {ApiError} When the server refuses or does not reply
 *
 * @example
 * ```ts
 * await resetPassword({ token, password })
 * ```
 */
export default async function resetPassword({
  token,
  password,
}: ResetPasswordParams): Promise<Account> {
  const account = await sendRequest({
    method: 'POST',
    path: '/password-resets',
    body: { token, password },
    schema: ACCOUNT_SCHEMA,
  });
  // NOTE: Published whatever happened since: this reply also set the cookie.
  sessionChannel.publish({ kind: SessionChangeKind.SignedIn, account });
  return account;
}
