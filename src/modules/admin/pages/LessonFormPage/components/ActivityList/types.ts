import type { LessonActivity } from 'modules/admin/types';

export interface ActivityListProps {
  lessonId: string;
  activities: LessonActivity[];
  /** What is wrong with the list as a whole. */
  errorMessage?: string;
  onChange: (activities: LessonActivity[]) => void;
}
