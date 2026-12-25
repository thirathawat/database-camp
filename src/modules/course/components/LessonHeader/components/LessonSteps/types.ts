import type { Activity } from 'modules/api/types';

export interface LessonStepsProps {
  lessonId: string;
  /** The activities of the lesson in order. */
  activities: Pick<Activity, 'id' | 'title' | 'isCompleted'>[];
  /** The activity on screen; without one it is the reading. */
  currentActivityId?: string;
}
