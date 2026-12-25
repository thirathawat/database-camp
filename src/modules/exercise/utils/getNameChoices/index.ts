import type { ExerciseKind } from 'modules/api/constants';
import type { ExerciseOf } from 'modules/api/types';
import getAllowedNames from 'modules/exercise/utils/getAllowedNames';
import type { AllowedNames } from 'modules/exercise/utils/getAllowedNames/types';

/**
 * The names that the lists of a table offer. A gap is filled from the names to
 * choose, so the given ones are offered only for what a learner adds.
 */
export default function getNameChoices(
  exercise: ExerciseOf<ExerciseKind.Diagram>,
): AllowedNames {
  const { showsGaps, tables, columns } = exercise;
  return showsGaps ? { tables, columns } : getAllowedNames(exercise);
}
