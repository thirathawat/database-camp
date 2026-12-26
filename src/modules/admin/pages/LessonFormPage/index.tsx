import type { SubmitEvent } from 'react';
import Panel from 'common/components/Panel';
import DeletePanel from 'modules/admin/components/DeletePanel';
import PublicationPanel from 'modules/admin/components/PublicationPanel';
import PublicationStatus from 'modules/admin/components/PublicationStatus';
import SaveSection from 'modules/admin/components/SaveSection';
import useLessonEditing from 'modules/admin/hooks/useLessonEditing';
import useLinkedField from 'modules/admin/hooks/useLinkedField';
import * as adminLocales from 'modules/admin/locales';
import formStyles from 'modules/admin/styles/form.module.css';
import pageStyles from 'modules/admin/styles/page.module.css';
import type { LessonActivity } from 'modules/admin/types';
import ActivityList from './components/ActivityList';
import LessonFields from './components/LessonFields';
import * as locales from './locales';
import styles from './styles.module.css';

/**
 * The first page of the lesson editor: its fields and the list of its
 * activities.
 */
export default function LessonFormPage() {
  const { editor, topics, otherLessons, errorOf, onDelete } =
    useLessonEditing();
  useLinkedField();
  const { saved, draft } = editor;

  const handleActivitiesChange = (activities: LessonActivity[]) => {
    editor.setDraft({ ...draft, activities });
  };
  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    void editor.save();
  };

  return (
    <>
      <div className={styles.title}>
        <h1>{adminLocales.nameLesson(saved.content.title)}</h1>
        <PublicationStatus isPublished={saved.isPublished} />
      </div>
      <form className={pageStyles.sections} noValidate onSubmit={handleSubmit}>
        <Panel className={formStyles.form}>
          <h2>{locales.CONTENT}</h2>
          <LessonFields
            value={draft}
            onChange={editor.setDraft}
            errorOf={errorOf}
            topics={topics}
            otherLessons={otherLessons}
          />
        </Panel>
        <Panel className={formStyles.form}>
          <h2>{adminLocales.ACTIVITY}</h2>
          <ActivityList
            lessonId={saved.id}
            activities={draft.activities}
            errorMessage={errorOf('activities')}
            onChange={handleActivitiesChange}
          />
        </Panel>
        <SaveSection editor={editor} isSticky />
      </form>
      <PublicationPanel editor={editor} />
      <DeletePanel
        editor={editor}
        note={saved.isPublished ? locales.DELETE_LIVE : locales.DELETE_DRAFT}
        onDelete={onDelete}
      />
    </>
  );
}
