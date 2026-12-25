import type { CourseLesson } from 'modules/api/types';

/**
 * Tells whether every activity of the lesson is completed, which finishes it.
 *
 * @example
 * ```ts
 * topic.lessons.filter(isLessonFinished).length
 * ```
 */
export default function isLessonFinished({
  activityCount,
  completedCount,
}: Pick<CourseLesson, 'activityCount' | 'completedCount'>): boolean {
  return completedCount === activityCount;
}
