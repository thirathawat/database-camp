import { PROFILE_SCHEMA } from 'modules/api/constants';
import type { Profile } from 'modules/api/types';
import sendRequest from 'modules/api/utils/sendRequest';
import type { FetchProfileParams } from './types';

/**
 * Loads the profile of a learner.
 *
 * @throws {ApiError} When it could not be loaded
 *
 * @example
 * ```ts
 * const reply = await fetchProfile({ learnerId: 'learner-1', signal })
 * ```
 */
export default function fetchProfile({
  learnerId,
  signal,
}: FetchProfileParams): Promise<Profile> {
  return sendRequest({
    method: 'GET',
    path: `/learners/${encodeURIComponent(learnerId)}`,
    signal,
    schema: PROFILE_SCHEMA,
  });
}
