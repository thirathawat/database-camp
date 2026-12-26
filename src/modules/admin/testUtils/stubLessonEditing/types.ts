import type { LessonEditing } from 'modules/admin/hooks/useLessonEditing/types';
import type { LessonContent } from 'modules/admin/types';

export interface StubLessonEditingParams extends Partial<
  Omit<LessonEditing, 'editor'>
> {
  draft?: Partial<LessonContent>;
  saved?: Partial<LessonContent>;
  isPublished?: boolean;
}
