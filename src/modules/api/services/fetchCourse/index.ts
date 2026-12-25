import { COURSE_SCHEMA } from 'modules/api/constants';
import type { LoadParams, Course } from 'modules/api/types';
import sendRequest from 'modules/api/utils/sendRequest';

/**
 * Loads the course with the progress of the learner.
 *
 * @throws {ApiError} When it could not be loaded
 *
 * @example
 * ```ts
 * const reply = await fetchCourse({ signal })
 * ```
 */
export default function fetchCourse({
  signal,
}: LoadParams = {}): Promise<Course> {
  return sendRequest({
    method: 'GET',
    path: '/course',
    signal,
    schema: COURSE_SCHEMA,
  });
}
