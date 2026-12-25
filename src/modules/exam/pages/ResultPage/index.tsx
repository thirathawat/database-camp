import { useParams } from 'react-router';
import ButtonLink from 'common/components/ButtonLink';
import FailedStatus from 'common/components/FailedStatus';
import LoadingStatus from 'common/components/LoadingStatus';
import { ExamKind, ResourceStatus } from 'modules/api/constants';
import useResource from 'modules/api/hooks/useResource';
import fetchAttempt from 'modules/api/services/fetchAttempt';
import { GO_TO_EXAMS } from 'modules/exam/locales';
import { SitePath } from 'modules/root/paths';
import ExamResult from './components/ExamResult';
import PlacementResult from './components/PlacementResult';
import * as locales from './locales';
import styles from './styles.module.css';

export default function ResultPage() {
  const { attemptId = '' } = useParams<'attemptId'>();
  const resource = useResource({
    key: attemptId,
    load: (signal) => fetchAttempt({ attemptId, signal }),
  });

  return (
    <div className={styles.page}>
      {resource.status === ResourceStatus.Loading && <LoadingStatus />}
      {resource.status === ResourceStatus.NotFound && (
        <>
          <h1>{locales.NOT_FOUND}</h1>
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
            onRetry={resource.reload}
            isRetrying={resource.isReloading}
          />
        </>
      )}
      {resource.status === ResourceStatus.Ready &&
        (resource.data.kind === ExamKind.Placement ? (
          <PlacementResult attempt={resource.data} />
        ) : (
          <ExamResult attempt={resource.data} />
        ))}
    </div>
  );
}
