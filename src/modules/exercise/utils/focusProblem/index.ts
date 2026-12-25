import focusFirstControl from 'modules/exercise/utils/focusFirstControl';
import getControlId from 'modules/exercise/utils/getControlId';
import type { FocusProblemParams } from './types';

/**
 * Moves the focus to the control of a problem that `checkAnswer` found. The
 * exercise's field has to be on the page.
 *
 * @example
 * ```ts
 * focusProblem({ id: fieldId, problem: problems[0] })
 * ```
 */
export default function focusProblem({
  id,
  problem,
}: FocusProblemParams): void {
  focusFirstControl([getControlId({ id, control: problem.control })]);
}
