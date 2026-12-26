import type { AuthoredExercise } from 'modules/admin/types';

/**
 * Tells whether an admin has written anything in an exercise.
 *
 * @example
 * ```ts
 * holdsText(createExercise(ExerciseKind.Matching)) // false
 * ```
 */
export default function holdsText(exercise: AuthoredExercise): boolean {
  return Object.entries(exercise).some(
    ([field, part]) => field !== 'kind' && isWritten(part),
  );
}

function isWritten(part: unknown): boolean {
  if (typeof part === 'string') {
    return part.trim() !== '';
  }
  return (
    typeof part === 'object' &&
    part !== null &&
    Object.entries(part).some(
      ([field, inner]) => field !== 'id' && isWritten(inner),
    )
  );
}
