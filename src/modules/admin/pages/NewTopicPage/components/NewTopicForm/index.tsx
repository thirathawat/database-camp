import { useRef, useState, type SubmitEvent } from 'react';
import { Navigate } from 'react-router';
import useFieldErrors from 'common/hooks/useFieldErrors';
import CreationSection from 'modules/admin/components/CreationSection';
import LeaveGuard from 'modules/admin/components/LeaveGuard';
import TopicFields from 'modules/admin/components/TopicFields';
import useDocumentCreation from 'modules/admin/hooks/useDocumentCreation';
import formStyles from 'modules/admin/styles/form.module.css';
import type {
  ContentPageState,
  TopicContent,
  TopicField,
} from 'modules/admin/types';
import findNextPosition from 'modules/admin/utils/findNextPosition';
import findTopicMistakes from 'modules/admin/utils/findTopicMistakes';
import isSameContent from 'modules/admin/utils/isSameContent';
import { ContentCollection } from 'modules/api/constants';
import useRequest from 'modules/api/hooks/useRequest';
import { SitePath } from 'modules/root/paths';
import * as locales from './locales';
import type { NewTopicFormProps } from './types';

export default function NewTopicForm({ topics }: NewTopicFormProps) {
  const [initialContent] = useState<TopicContent>({
    title: '',
    summary: '',
    position: findNextPosition(topics),
  });
  const [content, setContent] = useState(initialContent);
  const [isCreated, setCreated] = useState(false);
  const { create } = useDocumentCreation({
    collection: ContentCollection.Topics,
    known: topics,
  });
  const { isSending, problem, send } = useRequest();
  const formRef = useRef<HTMLFormElement>(null);
  const { errorOf, showMistakes } = useFieldErrors<TopicField>({
    formRef,
  });

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (showMistakes(findTopicMistakes(content))) {
      return;
    }
    const failure = await send(() => create(content));
    setCreated(!failure);
  };

  // An admin who left while it was being sent stays where they went.
  if (isCreated) {
    const state: ContentPageState = { notice: locales.created(content.title) };
    return <Navigate to={SitePath.Admin} state={state} replace />;
  }
  return (
    <form
      className={formStyles.form}
      ref={formRef}
      noValidate
      onSubmit={handleSubmit}
    >
      <LeaveGuard isActive={!isSameContent(content, initialContent)} />
      <TopicFields
        value={content}
        onChange={setContent}
        errorOf={errorOf}
        isReadOnly={isSending}
      />
      <CreationSection
        collection={ContentCollection.Topics}
        label={locales.CREATE}
        isSending={isSending}
        problem={problem}
      />
    </form>
  );
}
