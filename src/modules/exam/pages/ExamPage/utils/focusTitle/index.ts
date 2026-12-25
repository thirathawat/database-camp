/**
 * Gives the focus to a title as it arrives, when it is passed as its `ref`. A
 * learner who moved on meanwhile stays where they are: the focus is taken only
 * from what holds the title, which is where it is left when a control goes
 * away. The title needs a `tabIndex`.
 *
 * @example
 * ```tsx
 * <h1 ref={shouldFocus ? focusTitle : undefined} tabIndex={-1}>
 * ```
 */
export default function focusTitle(title: HTMLElement | null): void {
  // The body holds the title, as does a part that a failure left the focus on.
  if (title && document.activeElement?.contains(title)) {
    title.focus();
  }
}
