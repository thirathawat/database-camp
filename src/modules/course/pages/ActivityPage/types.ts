import type { Problem } from 'modules/api/types';
import type { AnswerProblem } from 'modules/exercise/types';
import type { FeedbackKind } from './constants';

/** What the learner is told about the answer they sent. */
export type Feedback =
  | { kind: FeedbackKind.Incomplete; problems: AnswerProblem[] }
  | { kind: FeedbackKind.Wrong }
  | { kind: FeedbackKind.Right; pointsEarned: number }
  | { kind: FeedbackKind.Refused; code: Problem['code'] };

/** A request that found no activity to act on. */
export interface GoneActivity {
  /** The page that sent it. */
  pageKey: string;
  wasAnswerRefused: boolean;
}
