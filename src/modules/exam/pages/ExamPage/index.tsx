import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import ButtonLink from 'common/components/ButtonLink';
import FailedStatus from 'common/components/FailedStatus';
import LoadingStatus from 'common/components/LoadingStatus';
import takeLostFocus from 'common/utils/takeLostFocus';
import {
  RefusalCode,
  ResourceStatus,
  SessionStatus,
} from 'modules/api/constants';
import { useSessionContext } from 'modules/api/contexts/SessionContext';
import useResource from 'modules/api/hooks/useResource';
import fetchExam from 'modules/api/services/fetchExam';
import { GO_TO_EXAMS } from 'modules/exam/locales';
import { SitePath } from 'modules/root/paths';
import ClosedExam from './components/ClosedExam';
import ExamSheet from './components/ExamSheet';
import SavedResultGate from './components/SavedResultGate';
import * as locales from './locales';
import styles from './styles.module.css';

export default function ExamPage() {
  const { examId = '' } = useParams<'examId'>();
  const session = useSessionContext();
  const resource = useResource({
    key: examId,
    load: (signal) => fetchExam({ examId, signal }),
  });
  const [statusBeforeReload, setStatusBeforeReload] =
    useState<ResourceStatus>();
  // What the page of one exam went through says nothing about another.
  useEffect(() => () => setStatusBeforeReload(undefined), [examId]);

  // The shell leads to signing in; the answers stay in the tab.
  if (session.status !== SessionStatus.SignedIn) {
    return null;
  }
  const learnerId = session.account.id;
  const reloadProblem =
    resource.status === ResourceStatus.Ready
      ? resource.reloadProblem
      : undefined;
  const isClosed =
    reloadProblem?.code === RefusalCode.ExamClosed ||
    (resource.status === ResourceStatus.Failed &&
      resource.problem.code === RefusalCode.ExamClosed);
  // The shell focuses the title of a new page, not one that replaces a failure.
  const hadFailed = statusBeforeReload === ResourceStatus.Failed;
  // Only the changed questions are loaded from an exam that was there, after
  // the server refused the answers to the one before.
  const wasRefused = statusBeforeReload === ResourceStatus.Ready;
  const reload = () => {
    if ('reload' in resource) {
      setStatusBeforeReload(resource.status);
      resource.reload();
    }
  };

  if (isClosed) {
    return (
      <div className={styles.page}>
        <ClosedExam
          learnerId={learnerId}
          examId={examId}
          wasRefused={wasRefused}
          shouldFocusTitle={hadFailed}
        />
      </div>
    );
  }
  return (
    <div className={styles.page}>
      {resource.status === ResourceStatus.Loading && <LoadingStatus />}
      {resource.status === ResourceStatus.NotFound && (
        <>
          <h1 ref={statusBeforeReload && takeLostFocus} tabIndex={-1}>
            {locales.NOT_FOUND}
          </h1>
          {wasRefused && <p>{locales.NOT_COUNTED}</p>}
          <ButtonLink className={styles.way} variant="soft" to={SitePath.Exams}>
            {GO_TO_EXAMS}
          </ButtonLink>
        </>
      )}
      {resource.status === ResourceStatus.Failed && (
        <>
          <h1>{locales.TITLE}</h1>
          <FailedStatus
            message={locales.LOADING_FAILED}
            onRetry={reload}
            isRetrying={resource.isReloading}
          />
        </>
      )}
      {resource.status === ResourceStatus.Ready && (
        <SavedResultGate
          key={`${learnerId}/${examId}`}
          learnerId={learnerId}
          examId={examId}
        >
          <ExamSheet
            exam={resource.data}
            learnerId={learnerId}
            isReloadFailed={reloadProblem !== undefined}
            isReloading={resource.isReloading}
            onReload={reload}
            shouldFocusTitle={hadFailed}
          />
        </SavedResultGate>
      )}
    </div>
  );
}
