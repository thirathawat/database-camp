import FieldFrame from 'common/components/FieldFrame';
import fieldStyles from 'common/styles/field.module.css';
import type { TextFieldProps } from './types';

export default function TextField({
  'aria-describedby': describedBy,
  className,
  errorMessage,
  id,
  label,
  rule,
  ...props
}: TextFieldProps) {
  return (
    <FieldFrame
      className={className}
      id={id}
      label={label}
      rule={rule}
      errorMessage={errorMessage}
      aria-describedby={describedBy}
    >
      {(control) => (
        <input className={fieldStyles.control} {...props} {...control} />
      )}
    </FieldFrame>
  );
}
