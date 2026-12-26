import { useState, type ChangeEvent } from 'react';
import TextField from 'common/components/TextField';
import type { WholeNumberFieldProps } from './types';

const parseWholeNumber = (text: string) => {
  // Adding 0 turns -0 into 0, which is what the server stores.
  const number = /^\s*-?\d+\s*$/.test(text) ? Number(text) + 0 : NaN;
  return Number.isSafeInteger(number) ? number : NaN;
};

const toText = (value: number) => (Number.isNaN(value) ? '' : String(value));

/** Keeps what is typed as it is, also while it is not a number yet. */
export default function WholeNumberField({
  value,
  onChange,
  ...props
}: WholeNumberFieldProps) {
  const [text, setText] = useState(toText(value));
  const isReplaced = !Object.is(parseWholeNumber(text), value);

  const handleChange = ({ target }: ChangeEvent<HTMLInputElement>) => {
    setText(target.value);
    onChange(parseWholeNumber(target.value));
  };

  return (
    <TextField
      {...props}
      inputMode="numeric"
      value={isReplaced ? toText(value) : text}
      onChange={handleChange}
    />
  );
}
