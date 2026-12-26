import type { PartProblem } from 'modules/admin/types';

/**
 * Moves the problems of what a diagram gives to its tables, where an admin
 * chooses what is given. A mistake in the solution is one in the given part
 * too, so while there is one, only that is named.
 *
 * @example
 * ```ts
 * placeGivenProblems([
 *   { path: 'exercise.given', code: ContentProblemCode.NothingToDo },
 * ]) // [{ path: 'exercise.solution.tables', code: … }]
 * ```
 */
export default function placeGivenProblems(
  problems: PartProblem[],
): PartProblem[] {
  return problems.flatMap((problem) => {
    const exercise = findGivingExercise(problem);
    if (exercise === undefined) {
      return [problem];
    }
    const isNamed =
      problems.some(({ path }) => path.startsWith(`${exercise}.solution.`)) ||
      problems.find((other) => findGivingExercise(other) === exercise) !==
        problem;
    return isNamed
      ? []
      : [{ path: `${exercise}.solution.tables`, code: problem.code }];
  });
}

function findGivingExercise({ path }: PartProblem): string | undefined {
  return /^(.*exercise)\.given\b/.exec(path)?.[1];
}
