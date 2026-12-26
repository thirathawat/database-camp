import type { SubmitEvent } from 'react';
import Panel from 'common/components/Panel';
import DeletePanel from 'modules/admin/components/DeletePanel';
import PublicationPanel from 'modules/admin/components/PublicationPanel';
import PublicationStatus from 'modules/admin/components/PublicationStatus';
import SaveSection from 'modules/admin/components/SaveSection';
import useExamEditing from 'modules/admin/hooks/useExamEditing';
import useLinkedField from 'modules/admin/hooks/useLinkedField';
import * as adminLocales from 'modules/admin/locales';
import formStyles from 'modules/admin/styles/form.module.css';
import pageStyles from 'modules/admin/styles/page.module.css';
import type { ExamQuestion } from 'modules/admin/types';
import { ExamKind } from 'modules/api/constants';
import ExamFields from './components/ExamFields';
import QuestionList from './components/QuestionList';
import * as locales from './locales';
import styles from './styles.module.css';

/** The first page of the exam editor: its fields and the list of its questions. */
export default function ExamFormPage() {
  const { editor, topics, wasPublished, errorOf, onDelete } = useExamEditing();
  useLinkedField();
  const { saved, draft } = editor;

  const handleQuestionsChange = (questions: ExamQuestion[]) => {
    editor.setDraft({ ...draft, questions });
  };
  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    void editor.save();
  };

  return (
    <>
      <div className={styles.title}>
        <h1>{adminLocales.nameExam(saved.content.title)}</h1>
        <PublicationStatus isPublished={saved.isPublished} />
      </div>
      <form className={pageStyles.sections} noValidate onSubmit={handleSubmit}>
        <Panel className={formStyles.form}>
          <h2>{locales.CONTENT}</h2>
          <ExamFields
            value={draft}
            onChange={editor.setDraft}
            errorOf={errorOf}
            topics={topics}
            isTopicLocked={
              wasPublished && draft.topicId === saved.content.topicId
            }
          />
        </Panel>
        <Panel className={formStyles.form}>
          <h2>{adminLocales.QUESTION}</h2>
          <QuestionList
            examId={saved.id}
            kind={draft.kind}
            topics={topics}
            questions={draft.questions}
            errorMessage={errorOf('questions')}
            onChange={handleQuestionsChange}
          />
        </Panel>
        <SaveSection editor={editor} isSticky />
      </form>
      <PublicationPanel
        editor={editor}
        note={findPublicationNote(
          saved.content.kind,
          saved.isPublished,
          wasPublished,
        )}
      />
      <DeletePanel
        editor={editor}
        note={
          wasPublished ? adminLocales.EXAM_WAS_PUBLISHED : locales.DELETE_DRAFT
        }
        isKept={wasPublished}
        onDelete={onDelete}
      />
    </>
  );
}

function findPublicationNote(
  kind: string,
  isPublished: boolean,
  wasPublished: boolean,
) {
  if (isPublished) {
    return adminLocales.EXAM_LIVE_NOTE;
  }
  if (kind === ExamKind.Topic) {
    return wasPublished
      ? locales.FINAL_EXAM_NOTE
      : `${locales.PUBLISH_TOPIC_NOTE} ${locales.FINAL_EXAM_NOTE}`;
  }
  return wasPublished ? undefined : locales.PUBLISH_NOTE;
}
