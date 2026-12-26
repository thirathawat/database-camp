import type { AuthoredExerciseOf } from 'modules/admin/types';
import type { ExerciseKind } from 'modules/api/constants';
import { EXERCISE_CREATOR_MAPPER } from './mappers';

/**
 * Starts an exercise with its smallest form, in which every text is empty.
 *
 * @example
 * ```ts
 * createExercise(ExerciseKind.Matching)
 * // { kind: 'MATCHING', pairs: [{ left: '', right: '' }], decoys: [] }
 * ```
 */
export default function createExercise<Kind extends ExerciseKind>(
  kind: Kind,
): AuthoredExerciseOf<Kind> {
  return EXERCISE_CREATOR_MAPPER[kind]();
}
