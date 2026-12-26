import FieldFrame from 'common/components/FieldFrame';
import fieldStyles from 'common/styles/field.module.css';
import styles from './styles.module.css';
import type { TextAreaProps } from './types';

export default function TextArea({
  'aria-describedby': describedBy,
  className,
  errorMessage,
  id,
  label,
  rule,
  ...props
}: TextAreaProps) {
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
        <textarea
          className={`${fieldStyles.control} ${styles.area}`}
          {...props}
          {...control}
        />
      )}
    </FieldFrame>
  );
}
