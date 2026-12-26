import type { SubmitEvent } from 'react';
import Panel from 'common/components/Panel';
import PublicationStatus from 'modules/admin/components/PublicationStatus';
import SaveSection from 'modules/admin/components/SaveSection';
import useLessonEditing from 'modules/admin/hooks/useLessonEditing';
import useLinkedField from 'modules/admin/hooks/useLinkedField';
import * as adminLocales from 'modules/admin/locales';
import formStyles from 'modules/admin/styles/form.module.css';
import LessonFields from './components/LessonFields';
import * as locales from './locales';
import styles from './styles.module.css';

/** The first page of the lesson editor: the lesson without its activities. */
export default function LessonFormPage() {
  const { editor, topics, otherLessons, errorOf } = useLessonEditing();
  useLinkedField();
  const { saved } = editor;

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
      <form className={styles.form} noValidate onSubmit={handleSubmit}>
        <Panel className={formStyles.form}>
          <h2>{locales.CONTENT}</h2>
          <LessonFields
            value={editor.draft}
            onChange={editor.setDraft}
            errorOf={errorOf}
            topics={topics}
            otherLessons={otherLessons}
          />
        </Panel>
        <SaveSection editor={editor} isSticky />
      </form>
    </>
  );
}
