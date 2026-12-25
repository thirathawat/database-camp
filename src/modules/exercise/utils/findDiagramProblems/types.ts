import type { ExerciseKind } from 'modules/api/constants';
import type { Diagram, ExerciseOf } from 'modules/api/types';

export interface FindDiagramProblemsParams {
  exercise: ExerciseOf<ExerciseKind.Diagram>;
  diagram: Diagram;
}
