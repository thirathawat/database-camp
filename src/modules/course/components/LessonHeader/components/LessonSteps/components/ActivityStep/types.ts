import type { Activity } from 'modules/api/types';

export interface ActivityStepProps {
  lessonId: string;
  activity: Pick<Activity, 'id' | 'title' | 'isCompleted'>;
  /** Its place in the lesson, counted from 1. */
  number: number;
  /** Whether the activity is the one on screen. */
  isCurrent: boolean;
}
