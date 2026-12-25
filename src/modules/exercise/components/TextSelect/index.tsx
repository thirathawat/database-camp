import type { ChangeEvent } from 'react';
import Select from 'common/components/Select';
import { CHOOSE } from 'modules/exercise/locales';
import type { TextSelectProps } from './types';

/** The shared list of texts to choose from, or none while it is not filled in. */
export default function TextSelect({
  value,
  options,
  onValueChange,
  ...props
}: TextSelectProps) {
  // NOTE: A list shows another choice for a value that it does not have.
  const shown =
    value && !options.some((option) => option.value === value)
      ? [...options, { value, label: value }]
      : options;

  const handleChange = (event: ChangeEvent<HTMLSelectElement>) =>
    onValueChange(event.target.value);

  return (
    <Select {...props} value={value} onChange={handleChange}>
      <option value="">{CHOOSE}</option>
      {shown.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </Select>
  );
}
