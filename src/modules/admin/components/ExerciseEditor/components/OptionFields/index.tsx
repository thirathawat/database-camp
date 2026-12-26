import type { ChangeEvent } from 'react';
import TextArea from 'common/components/TextArea';
import CheckboxField from 'modules/admin/components/CheckboxField';
import { CORRECT_OPTION } from 'modules/admin/locales';
import type { OptionFieldsProps } from './types';

/** One option and whether it is right. */
export default function OptionFields({
  part,
  path,
  name,
  onChange,
  errorOf,
}: OptionFieldsProps) {
  const handleTextChange = ({ target }: ChangeEvent<HTMLTextAreaElement>) => {
    onChange({ ...part, text: target.value });
  };
  const handleCorrectChange = (isCorrect: boolean) => {
    onChange({ ...part, isCorrect });
  };

  return (
    <>
      <TextArea
        label={name}
        name={`${path}.text`}
        rows={1}
        errorMessage={errorOf(`${path}.text`)}
        value={part.text}
        onChange={handleTextChange}
      />
      <CheckboxField checked={part.isCorrect} onChange={handleCorrectChange}>
        {CORRECT_OPTION}
      </CheckboxField>
    </>
  );
}
