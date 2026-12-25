import type { ExerciseKind } from 'modules/api/constants';
import type { ExerciseOf } from 'modules/api/types';

export interface FindOptionProblemsParams {
  exercise: ExerciseOf<ExerciseKind.MultipleChoice>;
  optionIds: string[];
}
