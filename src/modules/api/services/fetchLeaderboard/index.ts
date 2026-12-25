import { LEADERBOARD_SCHEMA } from 'modules/api/constants';
import type { LoadParams, Leaderboard } from 'modules/api/types';
import sendRequest from 'modules/api/utils/sendRequest';

/**
 * Loads the leaderboard.
 *
 * @throws {ApiError} When it could not be loaded
 *
 * @example
 * ```ts
 * const reply = await fetchLeaderboard({ signal })
 * ```
 */
export default function fetchLeaderboard({
  signal,
}: LoadParams = {}): Promise<Leaderboard> {
  return sendRequest({
    method: 'GET',
    path: '/leaderboard',
    signal,
    schema: LEADERBOARD_SCHEMA,
  });
}
