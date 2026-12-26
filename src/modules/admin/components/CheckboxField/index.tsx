import type { ChangeEvent } from 'react';
import styles from './styles.module.css';
import type { CheckboxFieldProps } from './types';

/** A setting that is on or off. */
export default function CheckboxField({
  checked,
  onChange,
  children,
}: CheckboxFieldProps) {
  const handleChange = ({ target }: ChangeEvent<HTMLInputElement>) => {
    onChange(target.checked);
  };

  return (
    <label className={styles.field}>
      <input
        className={styles.box}
        type="checkbox"
        checked={checked}
        onChange={handleChange}
      />
      {children}
    </label>
  );
}
