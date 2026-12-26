import type { ChangeEvent } from 'react';
import TextArea from 'common/components/TextArea';
import WholeNumberField from 'modules/admin/components/WholeNumberField';
import * as locales from './locales';
import type { HintFieldsProps } from './types';

/** One hint and what it costs to open. */
export default function HintFields({
  part,
  path,
  name,
  onChange,
  errorOf,
}: HintFieldsProps) {
  const handleTextChange = ({ target }: ChangeEvent<HTMLTextAreaElement>) => {
    onChange({ ...part, text: target.value });
  };
  const handleCostChange = (cost: number) => onChange({ ...part, cost });

  return (
    <>
      <TextArea
        label={name}
        name={`${path}.text`}
        rows={2}
        rule={locales.TEXT_RULE}
        errorMessage={errorOf(`${path}.text`)}
        value={part.text}
        onChange={handleTextChange}
      />
      <WholeNumberField
        label={locales.COST}
        name={`${path}.cost`}
        rule={locales.COST_RULE}
        errorMessage={errorOf(`${path}.cost`)}
        value={part.cost}
        onChange={handleCostChange}
      />
    </>
  );
}
