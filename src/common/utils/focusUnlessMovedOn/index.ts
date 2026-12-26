import focusInView from 'common/utils/focusInView';
import takeLostFocus from 'common/utils/takeLostFocus';
import type { FocusUnlessMovedOnParams } from './types';

/**
 * Takes the learner to what a reply brought, unless they have moved on: the
 * focus is taken from within `origin`, and otherwise only where `takeLostFocus`
 * takes it.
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
  if (origin?.contains(document.activeElement)) {
    focusInView(target);
  } else {
    takeLostFocus(target);
  }
}
