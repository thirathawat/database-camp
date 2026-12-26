import type { ExamEditing } from 'modules/admin/hooks/useExamEditing/types';
import type { ExamContent } from 'modules/admin/types';

export interface StubExamEditingParams extends Partial<
  Omit<ExamEditing, 'editor'>
> {
  draft?: Partial<ExamContent>;
  saved?: Partial<ExamContent>;
  isPublished?: boolean;
}
