import { useParams } from 'react-router';
import ButtonLink from 'common/components/ButtonLink';
import FailedStatus from 'common/components/FailedStatus';
import LoadingStatus from 'common/components/LoadingStatus';
import { ResourceStatus } from 'modules/api/constants';
import useResource from 'modules/api/hooks/useResource';
import fetchProfile from 'modules/api/services/fetchProfile';
import { GO_TO_COURSE } from 'modules/course/locales';
import { SitePath } from 'modules/root/paths';
import ProfileDetails from './components/ProfileDetails';
import * as locales from './locales';
import styles from './styles.module.css';

export default function ProfilePage() {
  const { learnerId = '' } = useParams<'learnerId'>();
  const resource = useResource({
    key: learnerId,
    load: (signal) => fetchProfile({ learnerId, signal }),
  });

  return (
    <div className={styles.page}>
      {resource.status === ResourceStatus.Loading && <LoadingStatus />}
      {resource.status === ResourceStatus.Failed && (
        <>
          <h1>{locales.TITLE}</h1>
          <FailedStatus
            message={locales.LOADING_FAILED}
            onRetry={resource.reload}
            isRetrying={resource.isReloading}
          />
        </>
      )}
      {resource.status === ResourceStatus.NotFound && (
        <>
          <h1>{locales.NOT_FOUND}</h1>
          <ButtonLink
            className={styles.way}
            variant="soft"
            to={SitePath.Course}
          >
            {GO_TO_COURSE}
          </ButtonLink>
        </>
      )}
      {resource.status === ResourceStatus.Ready && (
        <ProfileDetails key={learnerId} profile={resource.data} />
      )}
    </div>
  );
}
