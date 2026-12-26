import { useLocation, type Location } from 'react-router';
import ResourceNotice from 'modules/admin/components/ResourceNotice';
import pageStyles from 'modules/admin/styles/page.module.css';
import type { ContentPageState } from 'modules/admin/types';
import { ContentCollection, ResourceStatus } from 'modules/api/constants';
import useResource from 'modules/api/hooks/useResource';
import fetchDocuments from 'modules/api/services/fetchDocuments';
import ContentList from './components/ContentList';
import * as locales from './locales';

/** Everything an admin can edit, in the order of learners. */
export default function ContentPage() {
  const resource = useResource({
    load: async (signal) => {
      const [topics, lessons, exams] = await Promise.all([
        fetchDocuments({ collection: ContentCollection.Topics, signal }),
        fetchDocuments({ collection: ContentCollection.Lessons, signal }),
        fetchDocuments({ collection: ContentCollection.Exams, signal }),
      ]);
      return { topics, lessons, exams };
    },
  });
  const { state }: Location<ContentPageState | null> = useLocation();

  const content =
    resource.status === ResourceStatus.Ready ? resource.data : undefined;

  return (
    <div className={pageStyles.page}>
      <h1>{locales.TITLE}</h1>
      {state && <p role="status">{state.notice}</p>}
      <ResourceNotice resource={resource} message={locales.FAILED} />
      {content && <ContentList {...content} />}
    </div>
  );
}
