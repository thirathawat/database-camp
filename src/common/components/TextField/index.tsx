import { CircleAlert } from 'lucide-react';
import { useId } from 'react';
import fieldStyles from 'common/styles/field.module.css';
import styles from './styles.module.css';
import type { TextFieldProps } from './types';

export default function TextField({
  'aria-describedby': describedBy,
  className = '',
  errorMessage,
  id,
  label,
  rule,
  ...props
}: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;
  const ruleId = `${inputId}-rule`;
  const hasError = Boolean(errorMessage);
  const descriptionIds = [describedBy, rule && ruleId, hasError && errorId]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={`${styles.field} ${className}`}>
      <label className={styles.label} htmlFor={inputId}>
        {label}
      </label>
      <input
        className={fieldStyles.control}
        {...props}
        id={inputId}
        aria-invalid={hasError || undefined}
        aria-describedby={descriptionIds || undefined}
      />
      {hasError && (
        <p className={styles.error} id={errorId}>
          <CircleAlert size={20} aria-hidden="true" />
          {errorMessage}
        </p>
      )}
      {rule && (
        <p className={styles.rule} id={ruleId}>
          {rule}
        </p>
      )}
    </div>
  );
}
