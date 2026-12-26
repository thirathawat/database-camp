import type { Problem } from 'modules/api/types';
import { UNKNOWN_OUTCOME_CODES } from './constants';

/**
 * Tells whether the server may have made the change although the request
 * failed.
 *
 * @example
 * ```ts
 * isOutcomeUnknown({ code: LocalProblemCode.NoReply }) // true
 * ```
 */
export default function isOutcomeUnknown({ code }: Problem): boolean {
  return UNKNOWN_OUTCOME_CODES.includes(code);
}
