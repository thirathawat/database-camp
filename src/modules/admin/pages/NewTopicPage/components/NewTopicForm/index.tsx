import { useEffect, useRef, useState, type SubmitEvent } from 'react';
import { Navigate } from 'react-router';
import Button from 'common/components/Button';
import useFieldErrors from 'common/hooks/useFieldErrors';
import { RETRY } from 'common/locales';
import ChangeProblem from 'modules/admin/components/ChangeProblem';
import TopicFields from 'modules/admin/components/TopicFields';
import useDocumentCreation from 'modules/admin/hooks/useDocumentCreation';
import * as adminLocales from 'modules/admin/locales';
import { REFUSAL_MESSAGE_MAPPER } from 'modules/admin/mappers';
import type {
  ContentPageState,
  TopicContent,
  TopicField,
} from 'modules/admin/types';
import findTopicMistakes from 'modules/admin/utils/findTopicMistakes';
import { ContentCollection } from 'modules/api/constants';
import useRequest from 'modules/api/hooks/useRequest';
import isOutcomeUnknown from 'modules/api/utils/isOutcomeUnknown';
import { SitePath } from 'modules/root/paths';
import * as locales from './locales';
import styles from './styles.module.css';
import type { NewTopicFormProps } from './types';

export default function NewTopicForm({ topics }: NewTopicFormProps) {
  const [content, setContent] = useState<TopicContent>({
    title: '',
    summary: '',
    position: Math.max(0, ...topics.map((topic) => topic.content.position)) + 1,
  });
  const [isCreated, setCreated] = useState(false);
  const { create } = useDocumentCreation({
    collection: ContentCollection.Topics,
    known: topics,
  });
  const { isSending, problem, send } = useRequest();
  const formRef = useRef<HTMLFormElement>(null);
  const submitRef = useRef<HTMLButtonElement>(null);
  const { errorOf, showMistakes } = useFieldErrors<TopicField>({
    formRef,
  });
  const isUnconfirmed = problem !== undefined && isOutcomeUnknown(problem);

  // The message appears above the button and pushes it down.
  useEffect(() => {
    if (problem) {
      submitRef.current?.scrollIntoView({ block: 'nearest' });
    }
  }, [problem]);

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
      className={styles.form}
      ref={formRef}
      noValidate
      onSubmit={handleSubmit}
    >
      <TopicFields
        value={content}
        onChange={setContent}
        errorOf={errorOf}
        isReadOnly={isSending}
      />
      {problem && (
        <ChangeProblem>
          {isUnconfirmed
            ? locales.UNCONFIRMED
            : (REFUSAL_MESSAGE_MAPPER[problem.code] ?? adminLocales.REFUSED)}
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
