import EmptyStatus from 'common/components/EmptyStatus';
import FailedStatus from 'common/components/FailedStatus';
import LoadingStatus from 'common/components/LoadingStatus';
import { ContentCollection, ResourceStatus } from 'modules/api/constants';
import useResource from 'modules/api/hooks/useResource';
import fetchDocuments from 'modules/api/services/fetchDocuments';
import sortByPosition from 'modules/admin/utils/sortByPosition';
import TopicItem from './components/TopicItem';
import * as locales from './locales';
import styles from './styles.module.css';

/** Every topic, in the order of learners. */
export default function ContentPage() {
  const resource = useResource({
    load: (signal) =>
      fetchDocuments({ collection: ContentCollection.Topics, signal }),
  });
  const topics =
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
      {topics &&
        (topics.length === 0 ? (
          <EmptyStatus>{locales.NO_TOPICS}</EmptyStatus>
        ) : (
          <ul className={styles.topics}>
            {sortByPosition(topics).map((topic) => (
              <TopicItem key={topic.id} topic={topic} />
            ))}
          </ul>
        ))}
    </div>
  );
}
