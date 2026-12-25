import { EXAMS_SCHEMA } from 'modules/api/constants';
import type { LoadParams, Exams } from 'modules/api/types';
import sendRequest from 'modules/api/utils/sendRequest';

/**
 * Loads the published exams and the attempts of the learner.
 *
 * @throws {ApiError} When it could not be loaded
 *
 * @example
 * ```ts
 * const reply = await fetchExams({ signal })
 * ```
 */
export default function fetchExams({
  signal,
}: LoadParams = {}): Promise<Exams> {
  return sendRequest({
    method: 'GET',
    path: '/exams',
    signal,
    schema: EXAMS_SCHEMA,
  });
}
