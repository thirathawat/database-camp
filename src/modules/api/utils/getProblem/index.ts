import { RefusalCode } from 'modules/api/constants';
import type { Problem } from 'modules/api/types';
import ApiError from 'modules/api/utils/ApiError';

/**
 * Says what to tell the learner about an error that a request threw.
 *
 * @example
 * ```ts
 * openHint(hint).catch((error) => setProblem(getProblem(error)))
 * ```
 */
export default function getProblem(error: unknown): Problem {
  return error instanceof ApiError
    ? error.problem
    : { code: RefusalCode.Unexpected };
}
