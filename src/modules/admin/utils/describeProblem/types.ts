/** A problem in the words of an admin. */
export interface ProblemDescription {
  /** The part of the document it is in; empty for the document itself. */
  place: string;
  /** What to do about it. */
  message: string;
}
