import type { AnswerProblem } from 'modules/exercise/types';

export interface FocusProblemParams {
  /** The id given to the exercise's field. */
  id: string;
  problem: AnswerProblem;
}
