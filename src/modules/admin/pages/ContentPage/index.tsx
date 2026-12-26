import { useLocation, type Location } from 'react-router';
import ButtonLink from 'common/components/ButtonLink';
import EmptyStatus from 'common/components/EmptyStatus';
import FailedStatus from 'common/components/FailedStatus';
import LoadingStatus from 'common/components/LoadingStatus';
import { ContentCollection, ResourceStatus } from 'modules/api/constants';
import useResource from 'modules/api/hooks/useResource';
import fetchDocuments from 'modules/api/services/fetchDocuments';
import * as adminLocales from 'modules/admin/locales';
import type { ContentPageState } from 'modules/admin/types';
import pageStyles from 'modules/admin/styles/page.module.css';
import sortByPosition from 'modules/admin/utils/sortByPosition';
import { SitePath } from 'modules/root/paths';
import TopicItem from './components/TopicItem';
import * as locales from './locales';
import styles from './styles.module.css';

/** Every topic, in the order of learners. */
export default function ContentPage() {
  const resource = useResource({
    load: (signal) =>
      fetchDocuments({ collection: ContentCollection.Topics, signal }),
  });
  const { state }: Location<ContentPageState | null> = useLocation();
  const topics =
    resource.status === ResourceStatus.Ready ? resource.data : undefined;

  return (
    <div className={pageStyles.page}>
      <h1>{locales.TITLE}</h1>
      {state && <p role="status">{state.notice}</p>}
      {resource.status === ResourceStatus.Loading && <LoadingStatus />}
      {resource.status === ResourceStatus.Failed && (
        <FailedStatus
          message={adminLocales.TOPICS_FAILED}
          onRetry={resource.reload}
          isRetrying={resource.isReloading}
        />
      )}
      {resource.status === ResourceStatus.NotFound && (
        <p>{adminLocales.TOPICS_FAILED}</p>
      )}
      {topics && (
        <ButtonLink
          className={styles.add}
          variant="soft"
          to={SitePath.NewTopic}
        >
          {adminLocales.ADD_TOPIC}
        </ButtonLink>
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
