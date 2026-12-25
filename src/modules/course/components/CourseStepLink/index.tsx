import FailedStatus from 'common/components/FailedStatus';
import LoadingStatus from 'common/components/LoadingStatus';
import { ResourceStatus, SessionStatus } from 'modules/api/constants';
import { useSessionContext } from 'modules/api/contexts/SessionContext';
import useResource from 'modules/api/hooks/useResource';
import fetchCourse from 'modules/api/services/fetchCourse';
import NextStepLink from 'modules/course/components/NextStepLink';
import * as locales from 'modules/course/locales';
import getNextStepLink from 'modules/course/utils/getNextStepLink';
import styles from './styles.module.css';

/** The orange button to the next step of the course, as it is now. */
export default function CourseStepLink() {
  const session = useSessionContext();
  const resource = useResource({
    load: (signal) => fetchCourse({ signal }),
  });

  if (session.status !== SessionStatus.SignedIn) {
    return null;
  }

  // NOTE: The part stays through every state, and so the focus can stay in it.
  return (
    <div className={styles.step}>
      {resource.status === ResourceStatus.Loading && <LoadingStatus />}
      {resource.status === ResourceStatus.Failed && (
        <FailedStatus
          message={locales.NEXT_STEP_FAILED}
          onRetry={resource.reload}
          isRetrying={resource.isReloading}
        />
      )}
      {resource.status === ResourceStatus.Ready && (
        <NextStepLink
          {...getNextStepLink({
            course: resource.data,
            learnerId: session.account.id,
          })}
        />
      )}
    </div>
  );
}
