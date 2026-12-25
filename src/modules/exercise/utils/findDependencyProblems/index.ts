import { CONTROL_KEY } from 'modules/exercise/keys';
import * as locales from 'modules/exercise/locales';
import type { AnswerProblem, FoundProblems } from 'modules/exercise/types';
import getDependencyKey from 'modules/exercise/utils/getDependencyKey';
import getAllowedColumns from 'modules/exercise/utils/getAllowedColumns';
import type { FindDependencyProblemsParams } from './types';

/** Checks dependencies as the server does when it grades them. */
export default function findDependencyProblems({
  exercise,
  dependencies,
}: FindDependencyProblemsParams): FoundProblems {
  const allowed = getAllowedColumns(exercise);
  const unfit: AnswerProblem[] = [];
  const empty: AnswerProblem[] = [];
  if (dependencies.length === 0) {
    const control = CONTROL_KEY.addDependency;
    empty.push({ control, message: locales.NO_DEPENDENCY });
  }
  const filled = new Map<string, number>();
  const countGiven = (place: number): number => {
    const given = exercise.dependencies[place];
    return [...(given?.determinants ?? []), given?.dependent].filter(Boolean)
      .length;
  };
  dependencies.forEach(({ determinants, dependent }, dependency) => {
    const name = locales.DEPENDENCY_LABEL(dependency + 1);
    const notOffered = locales.DEPENDENCY_NOT_OFFERED(name);
    if (determinants.length === 0) {
      const control = CONTROL_KEY.addDeterminant(dependency);
      empty.push({ control, message: locales.NO_DETERMINANT(name) });
    }
    determinants.forEach((text, determinant) => {
      const control = CONTROL_KEY.determinant({ dependency, determinant });
      if (!text) {
        const label = locales.DETERMINANT_LABEL(determinant + 1);
        const message = locales.DETERMINANT_EMPTY({
          dependency: name,
          determinant: label,
        });
        empty.push({ control, message });
      } else if (!allowed.includes(text)) {
        unfit.push({ control, message: notOffered });
      } else if (determinants.indexOf(text) < determinant) {
        const message = locales.DETERMINANT_REPEATED({
          dependency: name,
          text,
        });
        unfit.push({ control, message });
      }
    });
    const control = CONTROL_KEY.dependent(dependency);
    if (!dependent) {
      empty.push({ control, message: locales.DEPENDENT_EMPTY(name) });
    } else if (!allowed.includes(dependent)) {
      unfit.push({ control, message: notOffered });
    }
    const key = getDependencyKey({ determinants, dependent });
    if (!key) {
      return;
    }
    const earlier = filled.get(key);
    if (earlier === undefined) {
      filled.set(key, dependency);
      return;
    }
    // NOTE: The repeat is the one with fewer given parts, which the learner can
    // change, and the later one when they have as many.
    const [stays, repeats] =
      countGiven(dependency) > countGiven(earlier)
        ? [dependency, earlier]
        : [earlier, dependency];
    const message = locales.DEPENDENCY_REPEATED({
      dependency: locales.DEPENDENCY_LABEL(repeats + 1),
      other: locales.DEPENDENCY_LABEL(stays + 1),
    });
    unfit.push({ control: CONTROL_KEY.dependency(repeats), message });
    filled.set(key, stays);
  });
  return { unfit, empty };
}
