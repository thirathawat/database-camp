import type { ExercisePartFieldsProps } from 'modules/admin/components/ExerciseEditor/types';
import type { ExerciseKind } from 'modules/api/constants';

export type SampleFieldsProps =
  ExercisePartFieldsProps<ExerciseKind.PeerReview>;
