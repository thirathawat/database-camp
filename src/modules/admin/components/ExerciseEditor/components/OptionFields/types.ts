import type { ExercisePartFieldsProps } from 'modules/admin/components/ExerciseEditor/types';
import type { ExerciseKind } from 'modules/api/constants';

export type OptionFieldsProps =
  ExercisePartFieldsProps<ExerciseKind.MultipleChoice>;
