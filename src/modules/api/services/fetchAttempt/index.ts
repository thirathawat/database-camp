import { ATTEMPT_SCHEMA } from 'modules/api/constants';
import type { Attempt } from 'modules/api/types';
import sendRequest from 'modules/api/utils/sendRequest';
import type { FetchAttemptParams } from './types';

/**
 * Loads one of the attempts of the learner.
 *
 * @throws {ApiError} When it could not be loaded
 *
 * @example
 * ```ts
 * const reply = await fetchAttempt({ attemptId: 'attempt-1', signal })
 * ```
 */
export default function fetchAttempt({
  attemptId,
  signal,
}: FetchAttemptParams): Promise<Attempt> {
  return sendRequest({
    method: 'GET',
    path: `/attempts/${encodeURIComponent(attemptId)}`,
    signal,
    schema: ATTEMPT_SCHEMA,
  });
}
