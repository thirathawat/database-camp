import EmptyStatus from 'common/components/EmptyStatus';
import FailedStatus from 'common/components/FailedStatus';
import LoadingStatus from 'common/components/LoadingStatus';
import Panel from 'common/components/Panel';
import { ResourceStatus, SessionStatus } from 'modules/api/constants';
import { useSessionContext } from 'modules/api/contexts/SessionContext';
import useResource from 'modules/api/hooks/useResource';
import fetchExams from 'modules/api/services/fetchExams';
import AttemptItem from './components/AttemptItem';
import BadgeShelf from './components/BadgeShelf';
import ExamCard from './components/ExamCard';
import FinalExamRequirements from './components/FinalExamRequirements';
import * as locales from './locales';
import styles from './styles.module.css';

export default function ExamsPage() {
  const session = useSessionContext();
  const resource = useResource({ load: (signal) => fetchExams({ signal }) });

  // The shell leads to signing in.
  if (session.status !== SessionStatus.SignedIn) {
    return null;
  }
  const overview =
    resource.status === ResourceStatus.Ready ? resource.data : undefined;
  const open = overview?.exams.filter((exam) => exam.isOpen) ?? [];

  return (
    <div className={styles.page}>
      <h1>{locales.TITLE}</h1>
      {resource.status === ResourceStatus.Loading && <LoadingStatus />}
      {resource.status === ResourceStatus.Failed && (
        <FailedStatus
          message={locales.LOADING_FAILED}
          onRetry={resource.reload}
          isRetrying={resource.isReloading}
        />
      )}
      {resource.status === ResourceStatus.NotFound && (
        <p>{locales.LOADING_FAILED}</p>
      )}
      {overview && (
        <>
          <Panel className={styles.section}>
            <h2>{locales.OPEN_NOW}</h2>
            {open.length === 0 ? (
              <EmptyStatus>{locales.NONE_OPEN}</EmptyStatus>
            ) : (
              <ul className={styles.open}>
                {open.map((exam) => (
                  <ExamCard key={exam.id} exam={exam} />
                ))}
              </ul>
            )}
          </Panel>
          <FinalExamRequirements exams={overview.exams} />
          <BadgeShelf exams={overview.exams} learnerId={session.account.id} />
          <Panel className={styles.section}>
            <h2>{locales.EARLIER}</h2>
            {overview.attempts.length === 0 ? (
              <EmptyStatus>{locales.NONE_SENT}</EmptyStatus>
            ) : (
              <ul className={styles.attempts}>
                {overview.attempts.map((attempt) => (
                  <AttemptItem key={attempt.id} attempt={attempt} />
                ))}
              </ul>
            )}
          </Panel>
        </>
      )}
    </div>
  );
}
