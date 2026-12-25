import EmptyStatus from 'common/components/EmptyStatus';
import FailedStatus from 'common/components/FailedStatus';
import LoadingStatus from 'common/components/LoadingStatus';
import Panel from 'common/components/Panel';
import { ResourceStatus } from 'modules/api/constants';
import useResource from 'modules/api/hooks/useResource';
import fetchLeaderboard from 'modules/api/services/fetchLeaderboard';
import LeaderboardList from './components/LeaderboardList';
import * as locales from './locales';
import styles from './styles.module.css';

export default function LeaderboardPage() {
  const resource = useResource({
    load: (signal) => fetchLeaderboard({ signal }),
  });
  const board =
    resource.status === ResourceStatus.Ready ? resource.data : undefined;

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
      {board && (
        <>
          <Panel variant="part">
            {board.viewer ? (
              <p className={styles.ownRank}>
                <span>{locales.OWN_RANK}</span>
                <strong>{board.viewer.rank}</strong>
              </p>
            ) : (
              <p>{locales.NO_OWN_RANK}</p>
            )}
          </Panel>
          <Panel className={styles.list}>
            <h2>{locales.TOP_LEARNERS}</h2>
            {board.learners.length === 0 ? (
              <EmptyStatus>{locales.NO_LEARNERS}</EmptyStatus>
            ) : (
              <LeaderboardList
                learners={board.learners}
                viewerId={board.viewer?.id}
              />
            )}
          </Panel>
        </>
      )}
    </div>
  );
}
