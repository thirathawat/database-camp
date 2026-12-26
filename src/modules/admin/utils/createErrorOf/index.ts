import type { ErrorOf, PartProblem } from 'modules/admin/types';
import describeProblem from 'modules/admin/utils/describeProblem';

/**
 * Tells each field of a draft what is wrong with its part.
 *
 * @example
 * ```ts
 * const errorOf = createErrorOf(editor.problems)
 * errorOf('title') // 'กรอกชื่อ'
 * ```
 */
export default function createErrorOf(problems: PartProblem[]): ErrorOf {
  return (path) => {
    const problem = problems.find((other) => other.path === path);
    return problem && describeProblem(problem).message;
  };
}
