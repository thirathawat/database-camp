import type { Course } from 'modules/api/types';

export interface NextStepPanelProps {
  course: Course;
  /** Whose profile the last step leads to. */
  learnerId: string;
}
