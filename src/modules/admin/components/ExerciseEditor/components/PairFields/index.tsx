import type { ChangeEvent } from 'react';
import TextArea from 'common/components/TextArea';
import * as locales from './locales';
import type { PairFieldsProps } from './types';

/** A text and what belongs to it. */
export default function PairFields({
  part,
  path,
  name,
  onChange,
  errorOf,
}: PairFieldsProps) {
  const handleLeftChange = ({ target }: ChangeEvent<HTMLTextAreaElement>) => {
    onChange({ ...part, left: target.value });
  };
  const handleRightChange = ({ target }: ChangeEvent<HTMLTextAreaElement>) => {
    onChange({ ...part, right: target.value });
  };

  return (
    <>
      <h3>{name}</h3>
      <TextArea
        label={locales.LEFT}
        name={`${path}.left`}
        rows={1}
        errorMessage={errorOf(`${path}.left`)}
        value={part.left}
        onChange={handleLeftChange}
      />
      <TextArea
        label={locales.RIGHT}
        name={`${path}.right`}
        rows={1}
        errorMessage={errorOf(`${path}.right`)}
        value={part.right}
        onChange={handleRightChange}
      />
    </>
  );
}
