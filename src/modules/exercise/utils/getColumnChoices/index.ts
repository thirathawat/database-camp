import type { ExerciseKind } from 'modules/api/constants';
import type { ExerciseOf } from 'modules/api/types';
import getAllowedColumns from 'modules/exercise/utils/getAllowedColumns';

/**
 * The columns that the lists of a dependency offer. A gap is filled from the
 * word bank, so the given columns are offered only for what a learner adds.
 */
export default function getColumnChoices(
  exercise: ExerciseOf<ExerciseKind.FunctionalDependencies>,
): string[] {
  return exercise.showsGaps ? exercise.wordBank : getAllowedColumns(exercise);
}
