import type { Answer, Exercise } from 'modules/api/types';

export interface CheckAnswerParams {
  exercise: Exercise;
  answer: Answer;
}
