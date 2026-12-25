import type { Activity } from 'modules/api/types';

export interface LessonNextStepProps {
  lessonId: string;
  /** The activities of the lesson in order. */
  activities: Pick<Activity, 'id' | 'title' | 'isCompleted'>[];
  /** Only activities after this one are offered. */
  afterActivityId?: string;
}
