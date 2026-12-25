import type { FocusUnlessMovedOnParams } from './types';

/**
 * Takes the learner to what a reply brought, unless they have moved on: the
 * focus is taken only from within `origin`, or from the body, where it lands
 * when the control it was on goes away.
 *
 * @example
 * ```ts
 * focusUnlessMovedOn({ target: messageRef.current, origin: hintRef.current })
 * ```
 */
export default function focusUnlessMovedOn({
  target,
  origin,
}: FocusUnlessMovedOnParams): void {
  const focused = document.activeElement;
  if (focused === document.body || origin?.contains(focused)) {
    target?.focus();
  }
}
