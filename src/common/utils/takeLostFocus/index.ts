import focusInView from 'common/utils/focusInView';

/**
 * Gives the focus to an element as it arrives, when it is passed as its `ref`.
 * A person who moved on meanwhile stays where they are: the focus is taken only
 * from what holds the element, which is where it is left when a control goes
 * away, and where WebKit leaves it after a tap on one. The element needs to take
 * focus.
 *
 * @example
 * ```tsx
 * <div ref={takeLostFocus} tabIndex={-1}>
 * ```
 */
export default function takeLostFocus(element: HTMLElement | null): void {
  if (element && document.activeElement?.contains(element)) {
    focusInView(element);
  }
}
