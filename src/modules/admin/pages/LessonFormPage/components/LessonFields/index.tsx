import type { ChangeEvent } from 'react';
import TextField from 'common/components/TextField';
import MarkdownField from 'modules/admin/components/MarkdownField';
import TopicSelect from 'modules/admin/components/TopicSelect';
import WholeNumberField from 'modules/admin/components/WholeNumberField';
import * as adminLocales from 'modules/admin/locales';
import sortByPosition from 'modules/admin/utils/sortByPosition';
import * as locales from './locales';
import type { LessonFieldsProps } from './types';

/** Everything an admin writes about a lesson, apart from its activities. */
export default function LessonFields({
  value,
  onChange,
  errorOf,
  topics,
  otherLessons,
}: LessonFieldsProps) {
  const neighbors = sortByPosition(
    otherLessons.filter(({ content }) => content.topicId === value.topicId),
  ).map(
    ({ content }) =>
      `${content.position} ${adminLocales.nameLesson(content.title)}`,
  );

  const handleTitleChange = ({ target }: ChangeEvent<HTMLInputElement>) => {
    onChange({ ...value, title: target.value });
  };
  const handleTopicChange = (topicId: string) => {
    onChange({ ...value, topicId });
  };
  const handleTextChange = (text: string) => onChange({ ...value, text });
  const handleVideoChange = ({ target }: ChangeEvent<HTMLInputElement>) => {
    onChange({ ...value, videoUrl: target.value });
  };
  const handlePositionChange = (position: number) => {
    onChange({ ...value, position });
  };

  return (
    <>
      <TextField
        label={adminLocales.LESSON_TITLE}
        name="title"
        rule={adminLocales.LESSON_TITLE_RULE}
        errorMessage={errorOf('title')}
        value={value.title}
        onChange={handleTitleChange}
      />
      <TopicSelect
        name="topicId"
        topics={topics}
        errorMessage={errorOf('topicId')}
        value={value.topicId}
        onChange={handleTopicChange}
      />
      <MarkdownField
        label={locales.TEXT}
        name="text"
        rows={8}
        rule={locales.TEXT_RULE}
        errorMessage={errorOf('text')}
        value={value.text}
        onChange={handleTextChange}
      />
      <TextField
        label={locales.VIDEO}
        name="videoUrl"
        inputMode="url"
        rule={locales.VIDEO_RULE}
        errorMessage={errorOf('videoUrl')}
        value={value.videoUrl}
        onChange={handleVideoChange}
      />
      <WholeNumberField
        label={locales.POSITION}
        name="position"
        rule={locales.positionRule(neighbors)}
        errorMessage={errorOf('position')}
        value={value.position}
        onChange={handlePositionChange}
      />
    </>
  );
}
