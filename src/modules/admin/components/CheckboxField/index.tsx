import { useId, type ChangeEvent } from 'react';
import styles from './styles.module.css';
import type { CheckboxFieldProps } from './types';

/** A setting that is on or off. */
export default function CheckboxField({
  checked,
  onChange,
  rule,
  children,
}: CheckboxFieldProps) {
  const ruleId = useId();

  const handleChange = ({ target }: ChangeEvent<HTMLInputElement>) => {
    onChange(target.checked);
  };

  return (
    <div>
      <label className={styles.field}>
        <input
          className={styles.box}
          type="checkbox"
          aria-describedby={rule && ruleId}
          checked={checked}
          onChange={handleChange}
        />
        {children}
      </label>
      {rule && (
        <p className={styles.rule} id={ruleId}>
          {rule}
        </p>
      )}
    </div>
  );
}
