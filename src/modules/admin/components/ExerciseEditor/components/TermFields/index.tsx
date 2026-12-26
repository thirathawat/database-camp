import type { ChangeEvent } from 'react';
import TextField from 'common/components/TextField';
import CheckboxField from 'modules/admin/components/CheckboxField';
import type { TermFieldsProps } from './types';

/** A column in a dependency and whether learners see it from the start. */
export default function TermFields({
  part,
  path,
  name,
  givenLabel,
  onChange,
  errorOf,
}: TermFieldsProps) {
  const handleTextChange = ({ target }: ChangeEvent<HTMLInputElement>) => {
    onChange({ ...part, text: target.value });
  };
  const handleGivenChange = (isGiven: boolean) => {
    onChange({ ...part, isGiven });
  };

  return (
    <div>
      <TextField
        label={name}
        name={`${path}.text`}
        errorMessage={errorOf(`${path}.text`)}
        value={part.text}
        onChange={handleTextChange}
      />
      <CheckboxField checked={part.isGiven} onChange={handleGivenChange}>
        {givenLabel}
      </CheckboxField>
    </div>
  );
}
