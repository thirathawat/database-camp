/**
 * Moves the focus to an element that takes it by itself, and brings all of it
 * into view, which `focus()` alone may not do: WebKit can drop its scroll, and
 * Firefox skips it when part of the element shows. Without an element, as with
 * an empty ref, nothing happens.
 *
 * @example
 * ```ts
 * focusInView(heading)
 * ```
 */
export default function focusInView(element: HTMLElement | null): void {
  element?.focus();
  element?.scrollIntoView({ block: 'nearest' });
}
