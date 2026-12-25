import { ACCOUNT_SCHEMA, SessionChangeKind } from 'modules/api/constants';
import type { Account } from 'modules/api/types';
import sendRequest from 'modules/api/utils/sendRequest';
import sessionChannel from 'modules/api/utils/sessionChannel';

/**
 * Changes the name of the signed-in account.
 *
 * @returns The account, with the name as the server kept it
 * @throws {ApiError} When the server refuses or does not reply
 *
 * @example
 * ```ts
 * await renameAccount('Mint J')
 * ```
 */
export default async function renameAccount(name: string): Promise<Account> {
  const publishReply = sessionChannel.bindPublisher();
  const account = await sendRequest({
    method: 'PATCH',
    path: '/me',
    body: { name },
    schema: ACCOUNT_SCHEMA,
  });
  publishReply({
    kind: SessionChangeKind.AccountChanged,
    changes: { name: account.name },
  });
  return account;
}
