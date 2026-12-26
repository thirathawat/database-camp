import type { AuthoredExerciseOf } from 'modules/admin/types';
import type { ExerciseKind } from 'modules/api/constants';

/** Starts each kind of exercise with its smallest form. */
export type ExerciseCreators = {
  [Kind in ExerciseKind]: () => AuthoredExerciseOf<Kind>;
};
