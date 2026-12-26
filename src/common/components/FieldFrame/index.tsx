import { useId } from 'react';
import FieldError from 'common/components/FieldError';
import styles from './styles.module.css';
import type { FieldFrameProps } from './types';

/** The label, error and rule around a control of one value. */
export default function FieldFrame({
  'aria-describedby': describedBy,
  children,
  className = '',
  errorMessage,
  id,
  label,
  rule,
}: FieldFrameProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const errorId = `${controlId}-error`;
  const ruleId = `${controlId}-rule`;
  const hasError = Boolean(errorMessage);
  const descriptionIds = [describedBy, rule && ruleId, hasError && errorId]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={`${styles.field} ${className}`}>
      <label className={styles.label} htmlFor={controlId}>
        {label}
      </label>
      {children({
        id: controlId,
        'aria-invalid': hasError || undefined,
        'aria-describedby': descriptionIds || undefined,
      })}
      {hasError && <FieldError id={errorId}>{errorMessage}</FieldError>}
      {rule && (
        <p className={styles.rule} id={ruleId}>
          {rule}
        </p>
      )}
    </div>
  );
}
