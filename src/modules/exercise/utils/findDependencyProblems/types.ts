import type { ExerciseKind } from 'modules/api/constants';
import type { ExerciseOf } from 'modules/api/types';
import type { Dependencies } from 'modules/exercise/types';

export interface FindDependencyProblemsParams {
  exercise: ExerciseOf<ExerciseKind.FunctionalDependencies>;
  dependencies: Dependencies;
}
