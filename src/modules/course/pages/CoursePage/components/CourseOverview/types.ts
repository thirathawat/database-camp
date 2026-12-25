import type { Course } from 'modules/api/types';

export interface CourseOverviewProps {
  course: Course;
  /** Whose profile the last step leads to. */
  learnerId: string;
}
