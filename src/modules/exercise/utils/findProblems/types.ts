import type { Answer, Exercise } from 'modules/api/types';

export interface FindProblemsParams {
  exercise: Exercise;
  answer: Answer;
}
