import { RefusalCode } from 'modules/api/constants';
import type { Problem } from 'modules/api/types';

/** How sending an answer ended. */
export enum FeedbackKind {
  Incomplete = 'incomplete',
  Wrong = 'wrong',
  Right = 'right',
  /** Not graded: refused, or without a reply. */
  Refused = 'refused',
}

/** Codes that mean the lesson on screen is out of date. */
export const STALE_LESSON_CODES: readonly Problem['code'][] = [
  RefusalCode.AnswerUnfit,
  RefusalCode.HintChanged,
  RefusalCode.HintOutOfOrder,
  RefusalCode.NotFound,
  // NOTE: A review on screen was open, so it has another diagram activity now.
  RefusalCode.ReviewClosed,
];
