import type { ExerciseKind } from 'modules/api/constants';
import type { Submission } from 'modules/api/types';
import type { KindAnswerProps } from 'modules/exercise/types';

export interface PeerReviewFieldProps extends Omit<
  KindAnswerProps<ExerciseKind.PeerReview>,
  'exercise'
> {
  /** The diagram under review. */
  submission?: Submission;
}
