import type { FocusUnlessMovedOnParams } from './types';

/**
 * Takes the learner to what a reply brought, unless they have moved on: the
 * focus is taken only from within `origin`, or from what holds the target, such
 * as the body, where it lands when the control it was on goes away. WebKit
 * leaves it on the main part of the page for a control that was tapped.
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
  if (focused?.contains(target) || origin?.contains(focused)) {
    // NOTE: A layout first, as WebKit drops the scroll of `focus()` when the
    // page got shorter in the same step.
    target?.getBoundingClientRect();
    target?.focus();
  }
}
