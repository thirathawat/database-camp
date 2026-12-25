import type { MouseEvent } from 'react';
import Button from 'common/components/Button';
import FailedStatus from 'common/components/FailedStatus';
import { LOADING } from 'common/locales';
import { RefusalCode } from 'modules/api/constants';
import { ELEMENT_ID } from 'modules/exam/pages/ExamPage/keys';
import * as locales from './locales';
import styles from './styles.module.css';
import type { SendProblemProps } from './types';

/** Says why the exam was not sent, or may not have been, and what helps. */
export default function SendProblem({
  problem,
  checked,
  isSending,
  isReloadFailed,
  isReloading,
  onRetry,
  onOpenQuestion,
  onReload,
}: SendProblemProps) {
  const unfit = checked.find(
    ({ question }) => question.id === problem.questionId,
  );

  const handleFix = (event: MouseEvent) => {
    event.preventDefault();
    if (unfit) {
      onOpenQuestion(unfit.question.id);
    }
  };

  if (problem.code === RefusalCode.ExamChanged) {
    return (
      <div className={styles.problem} role="alert">
        <p>{locales.QUESTIONS_CHANGED}</p>
        {/* A failure of an earlier try says nothing about this one. */}
        {isReloadFailed && !isReloading && <p>{locales.LOADING_FAILED}</p>}
        <Button
          variant="soft"
          workingLabel={isReloading ? LOADING : undefined}
          onClick={onReload}
        >
          {locales.LOAD_QUESTIONS}
        </Button>
      </div>
    );
  }
  if (problem.code === RefusalCode.AnswerUnfit) {
    return (
      <div className={styles.problem} role="alert">
        {unfit ? (
          <>
            <p>{locales.unfitAnswer(unfit.number)}</p>
            <a
              href={`#${ELEMENT_ID.question(unfit.number)}`}
              onClick={handleFix}
            >
              {locales.fixAnswer(unfit.number)}
            </a>
          </>
        ) : (
          <p>{locales.SOME_UNFIT}</p>
        )}
      </div>
    );
  }
  const isIdTaken = problem.code === RefusalCode.AttemptIdTaken;
  return (
    <FailedStatus
      message={isIdTaken ? locales.NOT_SENT : locales.OUTCOME_UNKNOWN}
      onRetry={onRetry}
      isRetrying={isSending}
    />
  );
}
