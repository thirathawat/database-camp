import type { AuthoredExerciseOf, EditableKind } from 'modules/admin/types';

/** Starts each kind of exercise with its smallest form. */
export type ExerciseCreators = {
  [Kind in EditableKind]: () => AuthoredExerciseOf<Kind>;
};
