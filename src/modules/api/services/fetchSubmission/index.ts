import { SUBMISSION_SCHEMA } from 'modules/api/constants';
import type { Submission } from 'modules/api/types';
import sendRequest from 'modules/api/utils/sendRequest';
import type { FetchSubmissionParams } from './types';

/**
 * Loads a diagram to review for a peer review activity.
 *
 * @throws {ApiError} When it could not be loaded
 *
 * @example
 * ```ts
 * const reply = await fetchSubmission({ activityId: 'review', signal })
 * ```
 */
export default function fetchSubmission({
  activityId,
  signal,
}: FetchSubmissionParams): Promise<Submission> {
  return sendRequest({
    method: 'GET',
    path: `/activities/${encodeURIComponent(activityId)}/submission`,
    signal,
    schema: SUBMISSION_SCHEMA,
  });
}
