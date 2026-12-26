import { useRef, useState, type SubmitEvent } from 'react';
import { Navigate } from 'react-router';
import Panel from 'common/components/Panel';
import useFieldErrors from 'common/hooks/useFieldErrors';
import DeletePanel from 'modules/admin/components/DeletePanel';
import LeaveGuard from 'modules/admin/components/LeaveGuard';
import ProblemSummary from 'modules/admin/components/ProblemSummary';
import SaveSection from 'modules/admin/components/SaveSection';
import TopicFields from 'modules/admin/components/TopicFields';
import useDocumentEditor from 'modules/admin/hooks/useDocumentEditor';
import useLinkedField from 'modules/admin/hooks/useLinkedField';
import * as adminLocales from 'modules/admin/locales';
import formStyles from 'modules/admin/styles/form.module.css';
import type { ContentPageState, TopicField } from 'modules/admin/types';
import findTopicMistakes from 'modules/admin/utils/findTopicMistakes';
import { ContentCollection } from 'modules/api/constants';
import { SitePath } from 'modules/root/paths';
import * as locales from './locales';
import type { TopicFormProps } from './types';

export default function TopicForm({ topic }: TopicFormProps) {
  const editor = useDocumentEditor({
    collection: ContentCollection.Topics,
    document: topic,
  });
  const [isDeleted, setDeleted] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const { errorOf, showMistakes } = useFieldErrors<TopicField>({ formRef });
  useLinkedField();

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!showMistakes(findTopicMistakes(editor.draft))) {
      void editor.save();
    }
  };
  const handleDelete = () => setDeleted(true);

  if (isDeleted) {
    const state: ContentPageState = {
      notice: adminLocales.deleted(
        adminLocales.TOPIC,
        editor.saved.content.title,
      ),
    };
    return <Navigate to={SitePath.Admin} state={state} replace />;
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
        note={locales.DELETE_NOTE}
        onDelete={handleDelete}
      />
    </>
  );
}
