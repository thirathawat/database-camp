import { useEffect, useRef, useState } from 'react';
import { generatePath, useNavigate } from 'react-router';
import { RefusalCode } from 'modules/api/constants';
import useRequest from 'modules/api/hooks/useRequest';
import submitAttempt from 'modules/api/services/submitAttempt';
import draftStorage from 'modules/exam/utils/draftStorage';
import type { CheckedQuestion } from 'modules/exam/utils/checkQuestions/types';
import createAttemptId from 'modules/exam/utils/createAttemptId';
import { AnswerStatus } from 'modules/exercise/constants';
import { SitePath } from 'modules/root/paths';
import type {
  SentAnswers,
  UseSubmitExamParams,
  UseSubmitExamReturn,
} from './types';

/**
 * Sends an exam and opens its result. The draft is dropped once a result is
 * known, and until then every try has the same attempt ID.
 *
 * @example
 * ```ts
 * const { isSending, problem, submit } = useSubmitExam(params)
 * ```
 */
export default function useSubmitExam({
  exam,
  learnerId,
  checked,
  attemptId,
  changeDraft,
}: UseSubmitExamParams): UseSubmitExamReturn {
  const { isSending, problem, send } = useRequest();
  const [sent, setSent] = useState<SentAnswers>();
  const navigate = useNavigate();
  const isMountedRef = useRef(true);
  const serializeAnswer = (questions: CheckedQuestion[]) => {
    const entry = questions.find(
      ({ question }) => question.id === problem?.questionId,
    );
    return JSON.stringify(entry?.answer);
  };
  // A refusal of an answer is over once that answer is changed.
  const isAboutNow =
    sent?.revision === exam.revision &&
    serializeAnswer(sent.checked) === serializeAnswer(checked);
  const currentProblem = isAboutNow ? problem : undefined;

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const submit = () => {
    if (isSending) {
      return;
    }
    // A taken ID belongs to another attempt, so this try needs its own.
    const isIdTaken = currentProblem?.code === RefusalCode.AttemptIdTaken;
    const usedId = (!isIdTaken && attemptId) || createAttemptId();
    const answers = checked
      .filter(({ status }) => status !== AnswerStatus.Unanswered)
      .map(({ question, answer }) => ({ questionId: question.id, answer }));

    // A notice with a button that sends again stays until the reply.
    const isKept =
      currentProblem?.code !== RefusalCode.ExamChanged &&
      currentProblem?.code !== RefusalCode.AnswerUnfit;

    changeDraft({ attemptId: usedId });
    setSent({
      revision: exam.revision,
      checked,
      keptProblem: isKept ? currentProblem : undefined,
    });
    void send(async () => {
      const attempt = await submitAttempt({
        examId: exam.id,
        attemptId: usedId,
        revision: exam.revision,
        answers,
      });
      draftStorage.remove({ learnerId, examId: exam.id });
      // The learner may have left while it was on its way.
      if (isMountedRef.current) {
        const path = generatePath(SitePath.Result, { attemptId: attempt.id });
        await navigate(path, { replace: true });
      }
    });
  };

  return {
    isSending,
    problem: isSending ? sent?.keptProblem : currentProblem,
    submit,
  };
}
