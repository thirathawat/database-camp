import checkAnswer from 'modules/exercise/utils/checkAnswer';
import createAnswer from 'modules/exercise/utils/createAnswer';
import type { CheckQuestionsParams, CheckedQuestion } from './types';

/**
 * Checks every answer of an exam, also those that are not on the screen.
 *
 * @example
 * ```ts
 * const checked = checkQuestions({ questions: exam.questions, answers })
 * ```
 */
export default function checkQuestions({
  questions,
  answers,
}: CheckQuestionsParams): CheckedQuestion[] {
  return questions.map((question, index) => {
    const { exercise } = question;
    const answer = answers[question.id] ?? createAnswer({ exercise });
    const { status, problems } = checkAnswer({ exercise, answer });
    return {
      question,
      number: index + 1,
      answer,
      status,
      problem: problems[0],
    };
  });
}
