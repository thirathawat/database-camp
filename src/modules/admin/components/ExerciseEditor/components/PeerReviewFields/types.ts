import type { ExerciseFieldsProps, LessonActivity } from 'modules/admin/types';
import type { ExerciseKind } from 'modules/api/constants';

export interface PeerReviewFieldsProps extends ExerciseFieldsProps<ExerciseKind.PeerReview> {
  /** The activities before this one in the lesson. */
  earlierActivities: LessonActivity[];
}
