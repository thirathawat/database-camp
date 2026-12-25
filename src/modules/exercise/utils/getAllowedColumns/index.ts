import type { ExerciseKind } from 'modules/api/constants';
import type { ExerciseOf } from 'modules/api/types';

/** Every column an answer may hold: the word bank and the given ones. */
export default function getAllowedColumns({
  wordBank,
  dependencies,
}: ExerciseOf<ExerciseKind.FunctionalDependencies>): string[] {
  const given = dependencies.flatMap(({ determinants, dependent }) => [
    ...determinants,
    dependent,
  ]);
  return [...new Set([...wordBank, ...given.filter(Boolean)])];
}
