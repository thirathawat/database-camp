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
import ExamEditor from './components/ExamEditor';
import * as locales from './locales';

/** Loads an exam for all of the pages it is edited on. */
export default function ExamEditorPage() {
  const { examId = '' } = useParams<'examId'>();
  const resource = useResource({
    key: examId,
    load: async (signal) => {
      const [exam, topics] = await Promise.all([
        fetchDocument({
          collection: ContentCollection.Exams,
          documentId: examId,
          signal,
        }),
        fetchDocuments({ collection: ContentCollection.Topics, signal }),
      ]);
      return { exam, topics };
    },
  });

  if (resource.status === ResourceStatus.Ready) {
    return <ExamEditor key={examId} {...resource.data} />;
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
