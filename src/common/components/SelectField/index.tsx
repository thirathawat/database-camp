import FieldFrame from 'common/components/FieldFrame';
import Select from 'common/components/Select';
import type { SelectFieldProps } from './types';

export default function SelectField({
  'aria-describedby': describedBy,
  className,
  errorMessage,
  id,
  label,
  rule,
  ...props
}: SelectFieldProps) {
  return (
    <FieldFrame
      className={className}
      id={id}
      label={label}
      rule={rule}
      errorMessage={errorMessage}
      aria-describedby={describedBy}
    >
      {(control) => <Select {...props} {...control} />}
    </FieldFrame>
  );
}
