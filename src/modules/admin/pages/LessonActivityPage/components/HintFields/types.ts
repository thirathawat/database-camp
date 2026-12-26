import type { PartFieldsProps } from 'modules/admin/components/PartList/types';
import type { ErrorOf, LessonHint } from 'modules/admin/types';

export interface HintFieldsProps extends PartFieldsProps<LessonHint> {
  errorOf: ErrorOf;
}
