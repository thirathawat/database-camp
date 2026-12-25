export interface OpenedHintProps {
  /** Its place among the hints, counted from 1. */
  number: number;
  /** Markdown of the hint. */
  text: string;
  /** Whether it was opened during this visit. */
  isNew: boolean;
}
