import type { Answer } from 'modules/api/types';

export interface SubmitAnswerParams {
  activityId: string;
  answer: Answer;
}
