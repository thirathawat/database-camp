import { UnsendableCode } from 'modules/admin/constants';
import type { PartProblem } from 'modules/admin/types';
import joinPath from 'modules/admin/utils/joinPath';

/**
 * Finds every number of a draft that was not understood. JSON would turn it
 * into `null`, which the server refuses without saying where it is.
 *
 * @example
 * ```ts
 * findNumberProblems({ title: 'Keys', position: NaN })
 * // [{ path: 'position', code: UnsendableCode.NotWholeNumber }]
 * ```
 */
export default function findNumberProblems(content: object): PartProblem[] {
  return findNaNs(content, []).map((steps) => ({
    path: joinPath(steps),
    code: UnsendableCode.NotWholeNumber,
  }));
}

function findNaNs(
  part: unknown,
  steps: (string | number)[],
): (string | number)[][] {
  if (Array.isArray(part)) {
    return part.flatMap((item, index) => findNaNs(item, [...steps, index]));
  }
  if (typeof part === 'object' && part !== null) {
    return Object.entries(part).flatMap(([key, value]) =>
      findNaNs(value, [...steps, key]),
    );
  }
  return Number.isNaN(part) ? [steps] : [];
}
