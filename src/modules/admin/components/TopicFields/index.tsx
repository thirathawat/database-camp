import type { ChangeEvent } from 'react';
import TextArea from 'common/components/TextArea';
import TextField from 'common/components/TextField';
import WholeNumberField from 'modules/admin/components/WholeNumberField';
import * as locales from 'modules/admin/locales';
import type { TopicFieldsProps } from './types';

/** Everything an admin writes about a topic. */
export default function TopicFields({
  value,
  onChange,
  errorOf,
  isReadOnly,
}: TopicFieldsProps) {
  const handleTitleChange = ({ target }: ChangeEvent<HTMLInputElement>) => {
    onChange({ ...value, title: target.value });
  };

  const handleSummaryChange = ({
    target,
  }: ChangeEvent<HTMLTextAreaElement>) => {
    onChange({ ...value, summary: target.value });
  };

  const handlePositionChange = (position: number) => {
    onChange({ ...value, position });
  };

  return (
    <>
      <TextField
        label={locales.TOPIC_TITLE}
        name="title"
        rule={locales.TOPIC_TITLE_RULE}
        readOnly={isReadOnly}
        errorMessage={errorOf('title')}
        value={value.title}
        onChange={handleTitleChange}
      />
      <TextArea
        label={locales.TOPIC_SUMMARY}
        name="summary"
        rows={2}
        rule={locales.TOPIC_SUMMARY_RULE}
        readOnly={isReadOnly}
        value={value.summary}
        onChange={handleSummaryChange}
      />
      <WholeNumberField
        label={locales.POSITION}
        name="position"
        rule={locales.TOPIC_POSITION_RULE}
        readOnly={isReadOnly}
        errorMessage={errorOf('position')}
        value={value.position}
        onChange={handlePositionChange}
      />
    </>
  );
}
