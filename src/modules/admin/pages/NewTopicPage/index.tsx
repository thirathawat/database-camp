import BackLink from 'common/components/BackLink';
import FailedStatus from 'common/components/FailedStatus';
import LoadingStatus from 'common/components/LoadingStatus';
import Panel from 'common/components/Panel';
import * as locales from 'modules/admin/locales';
import pageStyles from 'modules/admin/styles/page.module.css';
import { ContentCollection, ResourceStatus } from 'modules/api/constants';
import useResource from 'modules/api/hooks/useResource';
import fetchDocuments from 'modules/api/services/fetchDocuments';
import { SitePath } from 'modules/root/paths';
import NewTopicForm from './components/NewTopicForm';

export default function NewTopicPage() {
  const resource = useResource({
    load: (signal) =>
      fetchDocuments({ collection: ContentCollection.Topics, signal }),
  });
  const topics =
    resource.status === ResourceStatus.Ready ? resource.data : undefined;

  return (
    <div className={pageStyles.page}>
      <BackLink to={SitePath.Admin}>{locales.BACK_TO_CONTENT}</BackLink>
      <h1>{locales.ADD_TOPIC}</h1>
      {resource.status === ResourceStatus.Loading && <LoadingStatus />}
      {resource.status === ResourceStatus.Failed && (
        <FailedStatus
          message={locales.TOPICS_FAILED}
          onRetry={resource.reload}
          isRetrying={resource.isReloading}
        />
      )}
      {resource.status === ResourceStatus.NotFound && (
        <p>{locales.TOPICS_FAILED}</p>
      )}
      {topics && (
        <Panel>
          <NewTopicForm topics={topics} />
        </Panel>
      )}
    </div>
  );
}
