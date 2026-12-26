import { useRef, useState, type ChangeEvent, type SubmitEvent } from 'react';
import { generatePath, Navigate } from 'react-router';
import TextField from 'common/components/TextField';
import useFieldErrors from 'common/hooks/useFieldErrors';
import CreationSection from 'modules/admin/components/CreationSection';
import LeaveGuard from 'modules/admin/components/LeaveGuard';
import TopicSelect from 'modules/admin/components/TopicSelect';
import useDocumentCreation from 'modules/admin/hooks/useDocumentCreation';
import * as adminLocales from 'modules/admin/locales';
import formStyles from 'modules/admin/styles/form.module.css';
import findNextPosition from 'modules/admin/utils/findNextPosition';
import { ContentCollection } from 'modules/api/constants';
import useRequest from 'modules/api/hooks/useRequest';
import { SitePath } from 'modules/root/paths';
import * as locales from './locales';
import type { NewLessonField, NewLessonFormProps } from './types';

/** Starts a draft. The rest of it is written where it is edited. */
export default function NewLessonForm({ topics, lessons }: NewLessonFormProps) {
  const [title, setTitle] = useState('');
  const [topicId, setTopicId] = useState('');
  const [createdId, setCreatedId] = useState<string>();
  const { create } = useDocumentCreation({
    collection: ContentCollection.Lessons,
    known: lessons,
  });
  const { isSending, problem, send } = useRequest();
  const formRef = useRef<HTMLFormElement>(null);
  const { errorOf, showMistakes } = useFieldErrors<NewLessonField>({ formRef });

  const handleTitleChange = ({ target }: ChangeEvent<HTMLInputElement>) => {
    setTitle(target.value);
  };
  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const hasMistakes = showMistakes({
      ...(!title.trim() && { title: locales.TITLE_MISSING }),
      ...(!topicId && { topicId: adminLocales.CHOOSE_TOPIC }),
    });
    if (hasMistakes) {
      return;
    }
    const position = findNextPosition(
      lessons.filter(({ content }) => content.topicId === topicId),
    );
    void send(async () => {
      const lesson = await create({
        topicId,
        title,
        text: '',
        videoUrl: '',
        position,
        activities: [],
      });
      setCreatedId(lesson.id);
    });
  };

  // An admin who left while it was being sent stays where they went.
  if (createdId) {
    const path = generatePath(SitePath.AdminLesson, { lessonId: createdId });
    return <Navigate to={path} replace />;
  }
  return (
    <form
      className={formStyles.form}
      ref={formRef}
      noValidate
      onSubmit={handleSubmit}
    >
      <LeaveGuard isActive={title !== '' || topicId !== ''} />
      <TextField
        label={adminLocales.LESSON_TITLE}
        name="title"
        rule={adminLocales.LESSON_TITLE_RULE}
        readOnly={isSending}
        errorMessage={errorOf('title')}
        value={title}
        onChange={handleTitleChange}
      />
      <TopicSelect
        name="topicId"
        topics={topics}
        disabled={isSending}
        errorMessage={errorOf('topicId')}
        value={topicId}
        onChange={setTopicId}
      />
      <p>{locales.DRAFT_NOTE}</p>
      <CreationSection
        collection={ContentCollection.Lessons}
        label={locales.CREATE}
        isSending={isSending}
        problem={problem}
      />
    </form>
  );
}
