import { useParams } from 'react-router';
import BackLink from 'common/components/BackLink';
import ResourceNotice from 'modules/admin/components/ResourceNotice';
import * as adminLocales from 'modules/admin/locales';
import pageStyles from 'modules/admin/styles/page.module.css';
import findTopicUse from 'modules/admin/utils/findTopicUse';
import { ContentCollection, ResourceStatus } from 'modules/api/constants';
import useResource from 'modules/api/hooks/useResource';
import fetchDocument from 'modules/api/services/fetchDocument';
import fetchDocuments from 'modules/api/services/fetchDocuments';
import { SitePath } from 'modules/root/paths';
import TopicForm from './components/TopicForm';
import * as locales from './locales';

export default function TopicPage() {
  const { topicId = '' } = useParams<'topicId'>();
  const resource = useResource({
    key: topicId,
    load: async (signal) => {
      const [topic, use] = await Promise.all([
        fetchDocument({
          collection: ContentCollection.Topics,
          documentId: topicId,
          signal,
        }),
        // The topic can be edited without it, and the server checks a deletion.
        loadUse(topicId, signal).catch(() => undefined),
      ]);
      return { topic, use };
    },
  });

  return (
    <div className={pageStyles.page}>
      <BackLink to={SitePath.Admin}>{adminLocales.BACK_TO_CONTENT}</BackLink>
      <h1>
        {resource.status === ResourceStatus.NotFound
          ? locales.TOPIC_NOT_FOUND
          : adminLocales.EDIT_TOPIC}
      </h1>
      {resource.status !== ResourceStatus.NotFound && (
        <ResourceNotice resource={resource} message={locales.TOPIC_FAILED} />
      )}
      {resource.status === ResourceStatus.Ready && (
        <TopicForm key={topicId} {...resource.data} />
      )}
    </div>
  );
}

async function loadUse(topicId: string, signal: AbortSignal) {
  const [lessons, exams] = await Promise.all([
    fetchDocuments({ collection: ContentCollection.Lessons, signal }),
    fetchDocuments({ collection: ContentCollection.Exams, signal }),
  ]);
  return findTopicUse({ topicId, lessons, exams });
}
