import type { ExerciseFieldsProps } from 'modules/admin/types';
import type { ExerciseKind } from 'modules/api/constants';

export type DependenciesFieldsProps =
  ExerciseFieldsProps<ExerciseKind.FunctionalDependencies>;
