import type { ExerciseKind } from 'modules/api/constants';
import type { KindAnswerProps } from 'modules/exercise/types';

export type DependenciesFieldProps =
  KindAnswerProps<ExerciseKind.FunctionalDependencies>;
