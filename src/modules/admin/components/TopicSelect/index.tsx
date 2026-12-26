import type { ChangeEvent } from 'react';
import SelectField from 'common/components/SelectField';
import * as locales from 'modules/admin/locales';
import sortByPosition from 'modules/admin/utils/sortByPosition';
import type { TopicSelectProps } from './types';

/** Chooses a topic. It never looks as if one was chosen when none is. */
export default function TopicSelect({
  topics,
  value,
  onChange,
  ...props
}: TopicSelectProps) {
  const isKnown = topics.some((topic) => topic.id === value);

  const handleChange = ({ target }: ChangeEvent<HTMLSelectElement>) => {
    onChange(target.value);
  };

  return (
    <SelectField
      {...props}
      label={locales.TOPIC}
      value={isKnown ? value : ''}
      onChange={handleChange}
    >
      {!isKnown && <option value="">{locales.CHOOSE_TOPIC}</option>}
      {sortByPosition(topics).map(({ id, content }) => (
        <option key={id} value={id}>
          {content.title}
        </option>
      ))}
    </SelectField>
  );
}
