import BackLink from 'common/components/BackLink';
import Panel from 'common/components/Panel';
import ResourceNotice from 'modules/admin/components/ResourceNotice';
import * as adminLocales from 'modules/admin/locales';
import formStyles from 'modules/admin/styles/form.module.css';
import pageStyles from 'modules/admin/styles/page.module.css';
import { ContentCollection, ResourceStatus } from 'modules/api/constants';
import useResource from 'modules/api/hooks/useResource';
import fetchDocuments from 'modules/api/services/fetchDocuments';
import { SitePath } from 'modules/root/paths';
import NewExamForm from './components/NewExamForm';
import * as locales from './locales';

export default function NewExamPage() {
  const resource = useResource({
    load: async (signal) => {
      const [topics, exams] = await Promise.all([
        fetchDocuments({ collection: ContentCollection.Topics, signal }),
        fetchDocuments({ collection: ContentCollection.Exams, signal }),
      ]);
      return { topics, exams };
    },
  });

  return (
    <div className={pageStyles.page}>
      <BackLink to={SitePath.Admin}>{adminLocales.BACK_TO_CONTENT}</BackLink>
      <h1>{adminLocales.ADD_EXAM}</h1>
      <ResourceNotice resource={resource} message={locales.FAILED} />
      {resource.status === ResourceStatus.Ready && (
        <Panel className={formStyles.form}>
          <NewExamForm {...resource.data} />
        </Panel>
      )}
    </div>
  );
}
