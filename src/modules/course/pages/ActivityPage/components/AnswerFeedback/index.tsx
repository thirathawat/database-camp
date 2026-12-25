import { useLayoutEffect, useRef } from 'react';
import ResultPanel from 'common/components/ResultPanel';
import { ResultKind } from 'common/components/ResultPanel/constants';
import { RefusalCode } from 'modules/api/constants';
import OwnDiagramNotice from 'modules/course/pages/ActivityPage/components/OwnDiagramNotice';
import { FeedbackKind } from 'modules/course/pages/ActivityPage/constants';
import * as locales from 'modules/course/pages/ActivityPage/locales';
import { REFUSAL_MESSAGE_MAPPER } from './mappers';
import styles from './styles.module.css';
import type { AnswerFeedbackProps } from './types';

/** Announces how sending an answer went, and moves to a right result. */
export default function AnswerFeedback({
  lessonId,
  feedback,
  diagramActivityId,
}: AnswerFeedbackProps) {
  const rightRef = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    if (feedback?.kind === FeedbackKind.Right) {
      rightRef.current?.focus();
    }
  }, [feedback]);

  return (
    <div className={styles.feedback} role="status">
      {feedback?.kind === FeedbackKind.Incomplete && (
        <ul className={styles.problems}>
          {feedback.problems.map(({ control, message }) => (
            <li key={`${control} ${message}`}>{message}</li>
          ))}
        </ul>
      )}
      {feedback?.kind === FeedbackKind.Wrong && (
        <ResultPanel kind={ResultKind.Wrong}>{locales.WRONG}</ResultPanel>
      )}
      {feedback?.kind === FeedbackKind.Right && (
        <ResultPanel kind={ResultKind.Right} ref={rightRef}>
          {locales.right(feedback.pointsEarned)}
        </ResultPanel>
      )}
      {feedback?.kind === FeedbackKind.Refused &&
        (feedback.code === RefusalCode.ReviewClosed && diagramActivityId ? (
          <OwnDiagramNotice
            lessonId={lessonId}
            activityId={diagramActivityId}
          />
        ) : (
          <ResultPanel kind={ResultKind.Ungraded}>
            {REFUSAL_MESSAGE_MAPPER[feedback.code] ?? locales.NOT_SENT}
          </ResultPanel>
        ))}
    </div>
  );
}
