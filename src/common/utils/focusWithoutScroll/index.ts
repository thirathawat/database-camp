/**
 * Moves the focus to a title or a part of a page, which takes no focus by
 * itself. The page stays scrolled where it is.
 *
 * @example
 * ```ts
 * focusWithoutScroll(heading)
 * ```
 */
export default function focusWithoutScroll(element: HTMLElement): void {
  element.tabIndex = -1;
  element.focus({ preventScroll: true });
}
