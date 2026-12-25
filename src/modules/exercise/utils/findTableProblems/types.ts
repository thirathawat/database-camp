import type { ExerciseKind } from 'modules/api/constants';
import type { Diagram, ExerciseOf } from 'modules/api/types';

export interface FindTableProblemsParams {
  exercise: ExerciseOf<ExerciseKind.Diagram>;
  tables: Diagram['tables'];
}
