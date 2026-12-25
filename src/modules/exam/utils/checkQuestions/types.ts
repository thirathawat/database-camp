import type { Answer, Question } from 'modules/api/types';
import type { AnswerStatus } from 'modules/exercise/constants';
import type { AnswerProblem } from 'modules/exercise/types';

export interface CheckQuestionsParams {
  questions: Question[];
  /** By question ID; a question that was not touched has none. */
  answers: Record<string, Answer>;
}

export interface CheckedQuestion {
  question: Question;
  /** Its place in the exam, from 1. */
  number: number;
  /** As the learner left it, or as it begins. */
  answer: Answer;
  status: AnswerStatus;
  /** The first one; a part that would be refused comes before an empty one. */
  problem?: AnswerProblem;
}
