import { LESSON_SCHEMA } from 'modules/api/constants';
import type { Lesson } from 'modules/api/types';
import sendRequest from 'modules/api/utils/sendRequest';
import type { FetchLessonParams } from './types';

/**
 * Loads a lesson with its activities.
 *
 * @throws {ApiError} When it could not be loaded
 *
 * @example
 * ```ts
 * const reply = await fetchLesson({ lessonId: 'hotel', signal })
 * ```
 */
export default function fetchLesson({
  lessonId,
  signal,
}: FetchLessonParams): Promise<Lesson> {
  return sendRequest({
    method: 'GET',
    path: `/lessons/${encodeURIComponent(lessonId)}`,
    signal,
    schema: LESSON_SCHEMA,
  });
}
