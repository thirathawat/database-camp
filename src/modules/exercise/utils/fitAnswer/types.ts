import type { Answer, Exercise } from 'modules/api/types';

export interface FitAnswerParams {
  /** The exercise as it is now. */
  exercise: Exercise;
  /** The answer to the exercise as it was. */
  answer: Answer;
}
