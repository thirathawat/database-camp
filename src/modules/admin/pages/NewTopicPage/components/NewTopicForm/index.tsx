import { useRef, useState, type SubmitEvent } from 'react';
import { Navigate } from 'react-router';
import Button from 'common/components/Button';
import useFieldErrors from 'common/hooks/useFieldErrors';
import { RETRY } from 'common/locales';
import ChangeProblem from 'modules/admin/components/ChangeProblem';
import LeaveGuard from 'modules/admin/components/LeaveGuard';
import TopicFields from 'modules/admin/components/TopicFields';
import useDocumentCreation from 'modules/admin/hooks/useDocumentCreation';
import useRevealedButton from 'modules/admin/hooks/useRevealedButton';
import formStyles from 'modules/admin/styles/form.module.css';
import type {
  ContentPageState,
  TopicContent,
  TopicField,
} from 'modules/admin/types';
import explainProblem from 'modules/admin/utils/explainProblem';
import findTopicMistakes from 'modules/admin/utils/findTopicMistakes';
import isSameContent from 'modules/admin/utils/isSameContent';
import { ContentCollection } from 'modules/api/constants';
import useRequest from 'modules/api/hooks/useRequest';
import isOutcomeUnknown from 'modules/api/utils/isOutcomeUnknown';
import { SitePath } from 'modules/root/paths';
import * as locales from './locales';
import type { NewTopicFormProps } from './types';

export default function NewTopicForm({ topics }: NewTopicFormProps) {
  const [initialContent] = useState<TopicContent>({
    title: '',
    summary: '',
    position: Math.max(0, ...topics.map((topic) => topic.content.position)) + 1,
  });
  const [content, setContent] = useState(initialContent);
  const [isCreated, setCreated] = useState(false);
  const { create } = useDocumentCreation({
    collection: ContentCollection.Topics,
    known: topics,
  });
  const { isSending, problem, send } = useRequest();
  const formRef = useRef<HTMLFormElement>(null);
  const submitRef = useRevealedButton(problem);
  const { errorOf, showMistakes } = useFieldErrors<TopicField>({
    formRef,
  });
  const isUnconfirmed = problem !== undefined && isOutcomeUnknown(problem);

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
      {problem && (
        <ChangeProblem>
          {explainProblem({ problem, unconfirmed: locales.UNCONFIRMED })}
        </ChangeProblem>
      )}
      <Button
        ref={submitRef}
        type="submit"
        workingLabel={isSending ? locales.CREATING : undefined}
      >
        {isUnconfirmed ? RETRY : locales.CREATE}
      </Button>
    </form>
  );
}
