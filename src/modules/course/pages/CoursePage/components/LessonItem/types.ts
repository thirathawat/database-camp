import type { CourseLesson } from 'modules/api/types';

export interface LessonItemProps {
  lesson: CourseLesson;
  /** The place of the lesson in its topic, from 1. */
  number: number;
  /** The next step of the course is this lesson. */
  isNext: boolean;
}
