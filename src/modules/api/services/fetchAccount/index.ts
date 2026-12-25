import { ACCOUNT_SCHEMA } from 'modules/api/constants';
import type { LoadParams, Account } from 'modules/api/types';
import sendRequest from 'modules/api/utils/sendRequest';

/**
 * Loads the signed-in account.
 *
 * @throws {ApiError} When it could not be loaded
 *
 * @example
 * ```ts
 * const reply = await fetchAccount({ signal })
 * ```
 */
export default function fetchAccount({
  signal,
}: LoadParams = {}): Promise<Account> {
  return sendRequest({
    method: 'GET',
    path: '/me',
    signal,
    schema: ACCOUNT_SCHEMA,
  });
}
