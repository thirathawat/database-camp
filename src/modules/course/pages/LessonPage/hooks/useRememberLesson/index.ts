import { useEffect } from 'react';
import rememberLesson from 'modules/api/services/rememberLesson';

/**
 * Remembers the lesson that the learner opened, to continue there later.
 *
 * @example
 * ```ts
 * useRememberLesson(lessonId)
 * ```
 */
export default function useRememberLesson(lessonId: string): void {
  useEffect(() => {
    // NOTE: Only the place to continue from is lost, which is no news to a reader.
    rememberLesson(lessonId).catch(() => {});
  }, [lessonId]);
}
