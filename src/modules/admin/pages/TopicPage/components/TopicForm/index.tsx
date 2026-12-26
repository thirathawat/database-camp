import { useRef, useState, type SubmitEvent } from 'react';
import Panel from 'common/components/Panel';
import useFieldErrors from 'common/hooks/useFieldErrors';
import DeletedRedirect from 'modules/admin/components/DeletedRedirect';
import DeletePanel from 'modules/admin/components/DeletePanel';
import LeaveGuard from 'modules/admin/components/LeaveGuard';
import ProblemSummary from 'modules/admin/components/ProblemSummary';
import SaveSection from 'modules/admin/components/SaveSection';
import TopicFields from 'modules/admin/components/TopicFields';
import useDocumentEditor from 'modules/admin/hooks/useDocumentEditor';
import useLinkedField from 'modules/admin/hooks/useLinkedField';
import formStyles from 'modules/admin/styles/form.module.css';
import type { TopicField, TopicUse } from 'modules/admin/types';
import findTopicMistakes from 'modules/admin/utils/findTopicMistakes';
import { ContentCollection } from 'modules/api/constants';
import * as locales from './locales';
import type { TopicFormProps } from './types';

export default function TopicForm({ topic, use }: TopicFormProps) {
  const editor = useDocumentEditor({
    collection: ContentCollection.Topics,
    document: topic,
  });
  const [isDeleted, setDeleted] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const { errorOf, showMistakes } = useFieldErrors<TopicField>({ formRef });
  useLinkedField();
  const isInUse = use !== undefined && use.lessonCount + use.examCount > 0;

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!showMistakes(findTopicMistakes(editor.draft))) {
      void editor.save();
    }
  };
  const handleDelete = () => setDeleted(true);

  if (isDeleted) {
    return (
      <DeletedRedirect
        collection={editor.collection}
        title={editor.saved.content.title}
      />
    );
  }
  return (
    <>
      <LeaveGuard isActive={editor.hasChanges} />
      <ProblemSummary editor={editor} />
      <Panel>
        <form
          className={formStyles.form}
          ref={formRef}
          noValidate
          onSubmit={handleSubmit}
        >
          <p>{locales.LIVE_NOTE}</p>
          <TopicFields
            value={editor.draft}
            onChange={editor.setDraft}
            errorOf={errorOf}
            isReadOnly={editor.isSaving}
          />
          <SaveSection editor={editor} />
        </form>
      </Panel>
      <DeletePanel
        editor={editor}
        note={findDeleteNote(use)}
        isKept={isInUse}
        onDelete={handleDelete}
      />
    </>
  );
}

function findDeleteNote(use: TopicUse | undefined) {
  if (!use) {
    return locales.DELETE_RULE;
  }
  if (use.hasPublishedExam) {
    return locales.EXAM_PUBLISHED;
  }
  const { lessonCount, examCount, hasDraftExam } = use;
  if (lessonCount + examCount === 0) {
    return locales.DELETE_NOTE;
  }
  return hasDraftExam
    ? locales.inUseWithDraftExam(lessonCount, examCount)
    : locales.inUse(lessonCount, examCount);
}
