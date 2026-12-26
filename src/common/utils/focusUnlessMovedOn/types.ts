export interface FocusUnlessMovedOnParams {
  /** What to focus; nothing happens without it. */
  target: HTMLElement | null;
  /** The part of the page the learner asked from, if it is still there. */
  origin: Element | null | undefined;
}
