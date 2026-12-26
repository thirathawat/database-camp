import { useParams } from 'react-router';
import BackLink from 'common/components/BackLink';
import FailedStatus from 'common/components/FailedStatus';
import LoadingStatus from 'common/components/LoadingStatus';
import * as adminLocales from 'modules/admin/locales';
import pageStyles from 'modules/admin/styles/page.module.css';
import { ContentCollection, ResourceStatus } from 'modules/api/constants';
import useResource from 'modules/api/hooks/useResource';
import fetchDocument from 'modules/api/services/fetchDocument';
import { SitePath } from 'modules/root/paths';
import TopicForm from './components/TopicForm';
import * as locales from './locales';

export default function TopicPage() {
  const { topicId = '' } = useParams<'topicId'>();
  const resource = useResource({
    key: topicId,
    load: (signal) =>
      fetchDocument({
        collection: ContentCollection.Topics,
        documentId: topicId,
        signal,
      }),
  });

  return (
    <div className={pageStyles.page}>
      <BackLink to={SitePath.Admin}>{adminLocales.BACK_TO_CONTENT}</BackLink>
      <h1>
        {resource.status === ResourceStatus.NotFound
          ? locales.TOPIC_NOT_FOUND
          : adminLocales.EDIT_TOPIC}
      </h1>
      {resource.status === ResourceStatus.Loading && <LoadingStatus />}
      {resource.status === ResourceStatus.Failed && (
        <FailedStatus
          message={locales.TOPIC_FAILED}
          onRetry={resource.reload}
          isRetrying={resource.isReloading}
        />
      )}
      {resource.status === ResourceStatus.Ready && (
        <TopicForm key={topicId} topic={resource.data} />
      )}
    </div>
  );
}
