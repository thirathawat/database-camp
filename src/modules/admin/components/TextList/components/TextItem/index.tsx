import type { ChangeEvent } from 'react';
import TextArea from 'common/components/TextArea';
import type { TextItemProps } from './types';

/** One text of a list. */
export default function TextItem({
  part,
  path,
  name,
  errorMessage,
  onChange,
}: TextItemProps) {
  const handleChange = ({ target }: ChangeEvent<HTMLTextAreaElement>) => {
    onChange(target.value);
  };

  return (
    <TextArea
      label={name}
      name={path}
      rows={1}
      errorMessage={errorMessage}
      value={part}
      onChange={handleChange}
    />
  );
}
