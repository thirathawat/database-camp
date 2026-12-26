import type { ErrorOf, LessonHint } from 'modules/admin/types';

export interface HintListProps {
  /** The path of the list; starts the `name` of each field. */
  path: string;
  hints: LessonHint[];
  onChange: (hints: LessonHint[]) => void;
  errorOf: ErrorOf;
}
