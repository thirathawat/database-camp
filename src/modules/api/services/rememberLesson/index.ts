import sendRequest from 'modules/api/utils/sendRequest';

/**
 * Remembers the lesson that was opened last, so that the learner can continue
 * there.
 *
 * @throws {ApiError} When the server refuses or does not reply
 *
 * @example
 * ```ts
 * await rememberLesson('hotel')
 * ```
 */
export default function rememberLesson(lessonId: string): Promise<void> {
  return sendRequest({
    method: 'PUT',
    path: '/me/lesson',
    body: { lessonId },
  });
}
