import type { Course } from 'modules/api/types';

export interface GetNextStepLinkParams {
  course: Course;
  /** Whose profile the last step leads to. */
  learnerId: string;
}

export interface NextStepLink {
  /** What the button says. */
  label: string;
  path: string;
  /** Of the lesson or exam; the profile has none. */
  title?: string;
}
