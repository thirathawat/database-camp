import type { ChangeEvent } from 'react';
import SelectField from 'common/components/SelectField';
import { EXAM_KIND } from 'modules/admin/locales';
import { EXAM_KIND_MAPPER } from 'modules/admin/mappers';
import { ExamKind } from 'modules/api/constants';
import * as locales from './locales';
import type { ExamKindSelectProps } from './types';

/** Chooses the kind of an exam. It never looks chosen when it is not. */
export default function ExamKindSelect({
  value,
  onChange,
  ...props
}: ExamKindSelectProps) {
  const handleChange = ({ target }: ChangeEvent<HTMLSelectElement>) => {
    onChange(target.value);
  };

  return (
    <SelectField
      {...props}
      label={EXAM_KIND}
      rule={locales.KIND_RULE}
      value={value}
      onChange={handleChange}
    >
      {!value && <option value="">{locales.CHOOSE_KIND}</option>}
      {Object.values(ExamKind).map((kind) => (
        <option key={kind} value={kind}>
          {EXAM_KIND_MAPPER[kind]}
        </option>
      ))}
    </SelectField>
  );
}
