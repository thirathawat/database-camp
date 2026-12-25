import type { Exercise } from 'modules/api/types';

export interface CreateAnswerParams {
  exercise: Exercise;
  /** The diagram under review; only a peer review has one. */
  submissionId?: string;
}
