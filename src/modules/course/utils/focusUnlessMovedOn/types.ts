export interface FocusUnlessMovedOnParams {
  /** What to focus; nothing happens without it. */
  target: HTMLElement | null;
  /** The part of the page the learner asked from. */
  origin?: Element | null;
}
