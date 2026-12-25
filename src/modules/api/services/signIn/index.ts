import { ACCOUNT_SCHEMA, SessionChangeKind } from 'modules/api/constants';
import type { Account } from 'modules/api/types';
import sendRequest from 'modules/api/utils/sendRequest';
import sessionChannel from 'modules/api/utils/sessionChannel';
import type { SignInParams } from './types';

/**
 * Signs in.
 *
 * @throws {ApiError} When the server refuses or does not reply
 *
 * @example
 * ```ts
 * await signIn({ email, password })
 * ```
 */
export default async function signIn({
  email,
  password,
}: SignInParams): Promise<Account> {
  const account = await sendRequest({
    method: 'POST',
    path: '/session',
    body: { email, password },
    schema: ACCOUNT_SCHEMA,
  });
  // NOTE: Published whatever happened since: this reply also set the cookie.
  sessionChannel.publish({ kind: SessionChangeKind.SignedIn, account });
  return account;
}
