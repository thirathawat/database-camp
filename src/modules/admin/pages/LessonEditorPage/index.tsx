import { useParams } from 'react-router';
import BackLink from 'common/components/BackLink';
import ResourceNotice from 'modules/admin/components/ResourceNotice';
import * as adminLocales from 'modules/admin/locales';
import pageStyles from 'modules/admin/styles/page.module.css';
import { ContentCollection, ResourceStatus } from 'modules/api/constants';
import useResource from 'modules/api/hooks/useResource';
import fetchDocument from 'modules/api/services/fetchDocument';
import fetchDocuments from 'modules/api/services/fetchDocuments';
import { SitePath } from 'modules/root/paths';
import LessonEditor from './components/LessonEditor';
import * as locales from './locales';

/** Loads a lesson for all of the pages it is edited on. */
export default function LessonEditorPage() {
  const { lessonId = '' } = useParams<'lessonId'>();
  const resource = useResource({
    key: lessonId,
    load: async (signal) => {
      const [lesson, topics, lessons] = await Promise.all([
        fetchDocument({
          collection: ContentCollection.Lessons,
          documentId: lessonId,
          signal,
        }),
        fetchDocuments({ collection: ContentCollection.Topics, signal }),
        fetchDocuments({ collection: ContentCollection.Lessons, signal }),
      ]);
      return {
        lesson,
        topics,
        otherLessons: lessons.filter(({ id }) => id !== lessonId),
      };
    },
  });

  if (resource.status === ResourceStatus.Ready) {
    return <LessonEditor key={lessonId} {...resource.data} />;
  }
  return (
    <div className={pageStyles.page}>
      <BackLink to={SitePath.Admin}>{adminLocales.BACK_TO_CONTENT}</BackLink>
      {resource.status === ResourceStatus.NotFound ? (
        <h1>{locales.NOT_FOUND}</h1>
      ) : (
        <>
          {resource.status === ResourceStatus.Failed && (
            <h1>{locales.TITLE}</h1>
          )}
          <ResourceNotice resource={resource} message={locales.FAILED} />
        </>
      )}
    </div>
  );
}
