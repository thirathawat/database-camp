import { useState } from 'react';
import ButtonLink from 'common/components/ButtonLink';
import FailedStatus from 'common/components/FailedStatus';
import LoadingStatus from 'common/components/LoadingStatus';
import { ExamKind, ResourceStatus } from 'modules/api/constants';
import useResource from 'modules/api/hooks/useResource';
import fetchExams from 'modules/api/services/fetchExams';
import { GO_TO_EXAMS } from 'modules/exam/locales';
import ResultRedirect from 'modules/exam/pages/ExamPage/components/ResultRedirect';
import { NOT_COUNTED } from 'modules/exam/pages/ExamPage/locales';
import focusTitle from 'modules/exam/pages/ExamPage/utils/focusTitle';
import draftStorage from 'modules/exam/utils/draftStorage';
import { SitePath } from 'modules/root/paths';
import * as locales from './locales';
import styles from './styles.module.css';
import type { ClosedExamProps } from './types';

/**
 * An exam that cannot be taken. Answers to it that turn out to be saved, and a
 * placement test that was taken, lead to their result.
 */
export default function ClosedExam({
  learnerId,
  examId,
  wasRefused,
  shouldFocusTitle,
}: ClosedExamProps) {
  const [sentAttemptId] = useState(
    () => draftStorage.load({ learnerId, examId })?.attemptId,
  );
  const resource = useResource({ load: (signal) => fetchExams({ signal }) });
  const { exams, attempts } =
    resource.status === ResourceStatus.Ready
      ? resource.data
      : { exams: [], attempts: [] };
  const isPlacement = exams.some(
    ({ id, kind }) => id === examId && kind === ExamKind.Placement,
  );
  // One placement test can be taken, also after it was replaced.
  const placement = attempts.find(
    (attempt) =>
      attempt.kind === ExamKind.Placement &&
      (isPlacement || attempt.examId === examId),
  );
  const saved = attempts.find((attempt) => attempt.id === sentAttemptId);
  const result = saved ?? placement;
  // The button that led here is gone, so the focus comes to the title.
  const titleRef = wasRefused || shouldFocusTitle ? focusTitle : undefined;

  if (resource.status === ResourceStatus.Loading) {
    return <LoadingStatus />;
  }
  if (result) {
    return (
      <ResultRedirect
        learnerId={learnerId}
        examId={examId}
        attemptId={result.id}
      />
    );
  }
  return (
    <div className={styles.closed}>
      <h1 ref={titleRef} tabIndex={-1}>
        {locales.TITLE}
      </h1>
      {wasRefused && <p>{NOT_COUNTED}</p>}
      <p>{locales.REASON}</p>
      {/* Its own root, where the focus stays once the failure is gone. */}
      <div className={styles.lookup}>
        {resource.status === ResourceStatus.Failed && (
          <FailedStatus
            message={locales.LOADING_FAILED}
            onRetry={resource.reload}
            isRetrying={resource.isReloading}
          />
        )}
        <ButtonLink className={styles.way} variant="soft" to={SitePath.Exams}>
          {GO_TO_EXAMS}
        </ButtonLink>
      </div>
    </div>
  );
}
