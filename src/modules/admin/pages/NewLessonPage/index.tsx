import BackLink from 'common/components/BackLink';
import ButtonLink from 'common/components/ButtonLink';
import Panel from 'common/components/Panel';
import ResourceNotice from 'modules/admin/components/ResourceNotice';
import * as adminLocales from 'modules/admin/locales';
import formStyles from 'modules/admin/styles/form.module.css';
import pageStyles from 'modules/admin/styles/page.module.css';
import { ContentCollection, ResourceStatus } from 'modules/api/constants';
import useResource from 'modules/api/hooks/useResource';
import fetchDocuments from 'modules/api/services/fetchDocuments';
import { SitePath } from 'modules/root/paths';
import NewLessonForm from './components/NewLessonForm';
import * as locales from './locales';

export default function NewLessonPage() {
  const resource = useResource({
    load: async (signal) => {
      const [topics, lessons] = await Promise.all([
        fetchDocuments({ collection: ContentCollection.Topics, signal }),
        fetchDocuments({ collection: ContentCollection.Lessons, signal }),
      ]);
      return { topics, lessons };
    },
  });
  const content =
    resource.status === ResourceStatus.Ready ? resource.data : undefined;

  return (
    <div className={pageStyles.page}>
      <BackLink to={SitePath.Admin}>{adminLocales.BACK_TO_CONTENT}</BackLink>
      <h1>{adminLocales.ADD_LESSON}</h1>
      <ResourceNotice resource={resource} message={locales.FAILED} />
      {content && (
        <Panel className={formStyles.form}>
          {content.topics.length === 0 ? (
            <>
              <p>{locales.NO_TOPICS}</p>
              <ButtonLink to={SitePath.NewTopic}>
                {adminLocales.ADD_TOPIC}
              </ButtonLink>
            </>
          ) : (
            <NewLessonForm {...content} />
          )}
        </Panel>
      )}
    </div>
  );
}
