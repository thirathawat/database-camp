import BackLink from 'common/components/BackLink';
import Panel from 'common/components/Panel';
import ResourceNotice from 'modules/admin/components/ResourceNotice';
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
      <ResourceNotice resource={resource} message={locales.TOPICS_FAILED} />
      {topics && (
        <Panel>
          <NewTopicForm topics={topics} />
        </Panel>
      )}
    </div>
  );
}
