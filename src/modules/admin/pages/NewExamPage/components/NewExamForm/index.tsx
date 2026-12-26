import { useRef, useState, type ChangeEvent, type SubmitEvent } from 'react';
import { generatePath, Navigate } from 'react-router';
import ButtonLink from 'common/components/ButtonLink';
import TextField from 'common/components/TextField';
import useFieldErrors from 'common/hooks/useFieldErrors';
import CreationSection from 'modules/admin/components/CreationSection';
import LeaveGuard from 'modules/admin/components/LeaveGuard';
import TopicSelect from 'modules/admin/components/TopicSelect';
import useDocumentCreation from 'modules/admin/hooks/useDocumentCreation';
import * as adminLocales from 'modules/admin/locales';
import ExamKindSelect from 'modules/admin/pages/NewExamPage/components/ExamKindSelect';
import formStyles from 'modules/admin/styles/form.module.css';
import { ContentCollection, ExamKind } from 'modules/api/constants';
import useRequest from 'modules/api/hooks/useRequest';
import { SitePath } from 'modules/root/paths';
import * as locales from './locales';
import type { NewExamField, NewExamFormProps } from './types';

/** Starts a draft. The rest of it is written where it is edited. */
export default function NewExamForm({ topics, exams }: NewExamFormProps) {
  const [kind, setKind] = useState('');
  const [topicId, setTopicId] = useState('');
  const [title, setTitle] = useState('');
  const [createdId, setCreatedId] = useState<string>();
  const { create } = useDocumentCreation({
    collection: ContentCollection.Exams,
    known: exams,
  });
  const { isSending, problem, send } = useRequest();
  const formRef = useRef<HTMLFormElement>(null);
  const { errorOf, showMistakes } = useFieldErrors<NewExamField>({ formRef });
  const isTopicExam = kind === ExamKind.Topic;

  const handleTitleChange = ({ target }: ChangeEvent<HTMLInputElement>) => {
    setTitle(target.value);
  };
  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const hasMistakes = showMistakes({
      ...(!kind && { kind: locales.KIND_MISSING }),
      ...(isTopicExam && !topicId && { topicId: adminLocales.CHOOSE_TOPIC }),
      ...(!title.trim() && { title: locales.TITLE_MISSING }),
    });
    if (hasMistakes) {
      return;
    }
    void send(async () => {
      const exam = await create({
        kind,
        topicId: isTopicExam ? topicId : '',
        title,
        instruction: '',
        badge: { name: '' },
        questions: [],
      });
      setCreatedId(exam.id);
    });
  };

  // An admin who left while it was being sent stays where they went.
  if (createdId) {
    const path = generatePath(SitePath.AdminExam, { examId: createdId });
    return <Navigate to={path} replace />;
  }
  return (
    <form
      className={formStyles.form}
      ref={formRef}
      noValidate
      onSubmit={handleSubmit}
    >
      <LeaveGuard isActive={topicId !== '' || title !== ''} />
      <ExamKindSelect
        name="kind"
        disabled={isSending}
        errorMessage={errorOf('kind')}
        value={kind}
        onChange={setKind}
      />
      {isTopicExam && topics.length === 0 ? (
        <>
          <p>{locales.NO_TOPICS}</p>
          <ButtonLink to={SitePath.NewTopic}>
            {adminLocales.ADD_TOPIC}
          </ButtonLink>
        </>
      ) : (
        <>
          {isTopicExam && (
            <TopicSelect
              name="topicId"
              topics={topics}
              disabled={isSending}
              errorMessage={errorOf('topicId')}
              value={topicId}
              onChange={setTopicId}
            />
          )}
          <TextField
            label={adminLocales.EXAM_TITLE}
            name="title"
            rule={adminLocales.EXAM_TITLE_RULE}
            readOnly={isSending}
            errorMessage={errorOf('title')}
            value={title}
            onChange={handleTitleChange}
          />
          <p>{locales.DRAFT_NOTE}</p>
          <CreationSection
            collection={ContentCollection.Exams}
            label={locales.CREATE}
            isSending={isSending}
            problem={problem}
          />
        </>
      )}
    </form>
  );
}
