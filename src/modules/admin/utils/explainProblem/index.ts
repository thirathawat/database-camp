import * as locales from 'modules/admin/locales';
import { REFUSAL_MESSAGE_MAPPER } from 'modules/admin/mappers';
import isOutcomeUnknown from 'modules/api/utils/isOutcomeUnknown';
import type { ExplainProblemParams } from './types';

/**
 * Says why a change of the content failed, or may have failed.
 *
 * @example
 * ```ts
 * explainProblem({ problem, unconfirmed: locales.UNCONFIRMED })
 * ```
 */
export default function explainProblem({
  problem,
  unconfirmed,
}: ExplainProblemParams): string {
  return isOutcomeUnknown(problem)
    ? unconfirmed
    : (REFUSAL_MESSAGE_MAPPER[problem.code] ?? locales.REFUSED);
}
