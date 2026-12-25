import type { Answer, Exercise } from 'modules/api/types';

export interface UseDraftAnswerParams {
  /** The exercise as it is now; a reload can bring another one. */
  exercise: Exercise;
  /** The diagram under review; only a peer review has one. */
  submissionId?: string;
}

/** The answer being worked on, and how to change it. */
export type UseDraftAnswerReturn = [Answer, (answer: Answer) => void];
