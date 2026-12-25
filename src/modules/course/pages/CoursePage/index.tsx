import FailedStatus from 'common/components/FailedStatus';
import LoadingStatus from 'common/components/LoadingStatus';
import { ResourceStatus, SessionStatus } from 'modules/api/constants';
import { useSessionContext } from 'modules/api/contexts/SessionContext';
import useResource from 'modules/api/hooks/useResource';
import fetchCourse from 'modules/api/services/fetchCourse';
import useReloadAfterEarlierRequest from 'modules/course/hooks/useReloadAfterEarlierRequest';
import CourseOverview from './components/CourseOverview';
import * as locales from './locales';
import styles from './styles.module.css';

export default function CoursePage() {
  const session = useSessionContext();
  const resource = useResource({
    load: (signal) => fetchCourse({ signal }),
  });
  useReloadAfterEarlierRequest({
    onReload:
      resource.status === ResourceStatus.Ready ? resource.reload : undefined,
  });

  return (
    <div className={styles.page}>
      {resource.status === ResourceStatus.Loading && <LoadingStatus />}
      {resource.status === ResourceStatus.Failed && (
        <>
          <h1>{locales.COURSE}</h1>
          <FailedStatus
            message={locales.LOADING_FAILED}
            onRetry={resource.reload}
            isRetrying={resource.isReloading}
          />
        </>
      )}
      {resource.status === ResourceStatus.NotFound && (
        <>
          <h1>{locales.COURSE}</h1>
          <p>{locales.LOADING_FAILED}</p>
        </>
      )}
      {resource.status === ResourceStatus.Ready &&
        session.status === SessionStatus.SignedIn && (
          <CourseOverview
            course={resource.data}
            learnerId={session.account.id}
          />
        )}
    </div>
  );
}
