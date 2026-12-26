import type { ErrorOf, LessonActivity } from 'modules/admin/types';

export interface ActivityFieldsProps {
  /** Starts the `name` of each field. */
  path: string;
  value: LessonActivity;
  onChange: (activity: LessonActivity) => void;
  errorOf: ErrorOf;
}
