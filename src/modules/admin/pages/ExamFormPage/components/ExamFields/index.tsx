import type { ChangeEvent } from 'react';
import TextField from 'common/components/TextField';
import MarkdownField from 'modules/admin/components/MarkdownField';
import TopicSelect from 'modules/admin/components/TopicSelect';
import * as adminLocales from 'modules/admin/locales';
import FixedValue from 'modules/admin/pages/ExamFormPage/components/FixedValue';
import { ExamKind } from 'modules/api/constants';
import * as locales from './locales';
import { KIND_NAME_MAPPER } from './mappers';
import type { ExamFieldsProps } from './types';

/** Everything an admin writes about an exam, apart from its questions. */
export default function ExamFields({
  value,
  onChange,
  errorOf,
  topics,
  isTopicLocked,
}: ExamFieldsProps) {
  const lockedTopic = isTopicLocked
    ? topics.find(({ id }) => id === value.topicId)
    : undefined;

  const handleTitleChange = ({ target }: ChangeEvent<HTMLInputElement>) => {
    onChange({ ...value, title: target.value });
  };
  const handleTopicChange = (topicId: string) => {
    onChange({ ...value, topicId });
  };
  const handleInstructionChange = (instruction: string) => {
    onChange({ ...value, instruction });
  };
  const handleBadgeNameChange = ({ target }: ChangeEvent<HTMLInputElement>) => {
    onChange({ ...value, badge: { ...value.badge, name: target.value } });
  };

  return (
    <>
      <FixedValue label={adminLocales.EXAM_KIND}>
        {KIND_NAME_MAPPER[value.kind] ?? value.kind}
      </FixedValue>
      <TextField
        label={adminLocales.EXAM_TITLE}
        name="title"
        rule={adminLocales.EXAM_TITLE_RULE}
        errorMessage={errorOf('title')}
        value={value.title}
        onChange={handleTitleChange}
      />
      {value.kind === ExamKind.Topic &&
        (lockedTopic ? (
          <FixedValue label={adminLocales.TOPIC} reason={locales.TOPIC_LOCKED}>
            {lockedTopic.content.title}
          </FixedValue>
        ) : (
          <TopicSelect
            name="topicId"
            topics={topics}
            errorMessage={errorOf('topicId')}
            value={value.topicId}
            onChange={handleTopicChange}
          />
        ))}
      {value.kind !== ExamKind.Placement && (
        <TextField
          label={locales.BADGE_NAME}
          name="badge.name"
          rule={locales.BADGE_NAME_RULE}
          errorMessage={errorOf('badge.name')}
          value={value.badge.name}
          onChange={handleBadgeNameChange}
        />
      )}
      <MarkdownField
        label={locales.INSTRUCTION}
        name="instruction"
        rule={locales.INSTRUCTION_RULE}
        errorMessage={errorOf('instruction')}
        value={value.instruction}
        onChange={handleInstructionChange}
      />
    </>
  );
}
