import { ACCOUNT_SCHEMA, SessionChangeKind } from 'modules/api/constants';
import type { Account } from 'modules/api/types';
import sendRequest from 'modules/api/utils/sendRequest';
import sessionChannel from 'modules/api/utils/sessionChannel';
import type { RegisterAccountParams } from './types';

/**
 * Creates a learner account and signs in with it.
 *
 * @throws {ApiError} When the server refuses or does not reply
 *
 * @example
 * ```ts
 * await registerAccount({ name, email, password })
 * ```
 */
export default async function registerAccount({
  name,
  email,
  password,
}: RegisterAccountParams): Promise<Account> {
  const account = await sendRequest({
    method: 'POST',
    path: '/accounts',
    body: { name, email, password },
    schema: ACCOUNT_SCHEMA,
  });
  // NOTE: Published whatever happened since: this reply also set the cookie.
  sessionChannel.publish({ kind: SessionChangeKind.SignedIn, account });
  return account;
}
