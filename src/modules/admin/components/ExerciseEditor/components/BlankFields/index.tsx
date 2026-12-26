import type { ChangeEvent } from 'react';
import TextArea from 'common/components/TextArea';
import TextField from 'common/components/TextField';
import * as locales from './locales';
import type { BlankFieldsProps } from './types';

/** A sentence that misses a word, and the word. */
export default function BlankFields({
  part,
  path,
  name,
  onChange,
  errorOf,
}: BlankFieldsProps) {
  const handleBeforeChange = ({ target }: ChangeEvent<HTMLTextAreaElement>) => {
    onChange({ ...part, before: target.value });
  };
  const handleTextChange = ({ target }: ChangeEvent<HTMLInputElement>) => {
    onChange({ ...part, text: target.value });
  };
  const handleAfterChange = ({ target }: ChangeEvent<HTMLTextAreaElement>) => {
    onChange({ ...part, after: target.value });
  };

  return (
    <>
      <h3>{name}</h3>
      <TextArea
        label={locales.BEFORE}
        name={`${path}.before`}
        rows={1}
        errorMessage={errorOf(`${path}.before`)}
        value={part.before}
        onChange={handleBeforeChange}
      />
      <TextField
        label={locales.TEXT}
        name={`${path}.text`}
        errorMessage={errorOf(`${path}.text`)}
        value={part.text}
        onChange={handleTextChange}
      />
      <TextArea
        label={locales.AFTER}
        name={`${path}.after`}
        rows={1}
        value={part.after}
        onChange={handleAfterChange}
      />
    </>
  );
}
