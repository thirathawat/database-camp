import createExercisePart from 'modules/admin/utils/createExercisePart';
import { ExerciseKind } from 'modules/api/constants';
import type { ExerciseCreators } from './types';

export const EXERCISE_CREATOR_MAPPER: ExerciseCreators = {
  [ExerciseKind.MultipleChoice]: () => ({
    kind: ExerciseKind.MultipleChoice,
    options: [
      createExercisePart(ExerciseKind.MultipleChoice),
      createExercisePart(ExerciseKind.MultipleChoice),
    ],
  }),
  [ExerciseKind.Matching]: () => ({
    kind: ExerciseKind.Matching,
    pairs: [createExercisePart(ExerciseKind.Matching)],
    decoys: [],
  }),
  [ExerciseKind.Completion]: () => ({
    kind: ExerciseKind.Completion,
    blanks: [createExercisePart(ExerciseKind.Completion)],
    decoys: [],
  }),
  [ExerciseKind.Grouping]: () => ({
    kind: ExerciseKind.Grouping,
    groups: [
      createExercisePart(ExerciseKind.Grouping),
      createExercisePart(ExerciseKind.Grouping),
    ],
  }),
};
