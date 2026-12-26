import { PART_CREATOR_MAPPER } from './mappers';
import type { ExerciseParts } from './types';

/**
 * Makes an empty part of an exercise: an option, a pair, a blank or a group.
 *
 * @example
 * ```ts
 * createExercisePart(ExerciseKind.Matching) // { left: '', right: '' }
 * ```
 */
export default function createExercisePart<Kind extends keyof ExerciseParts>(
  kind: Kind,
): ExerciseParts[Kind] {
  return PART_CREATOR_MAPPER[kind]();
}
