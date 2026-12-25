import styles from './styles.module.css';
import type { CheckboxButtonProps } from './types';

export default function CheckboxButton({
  children,
  className = '',
  ...props
}: CheckboxButtonProps) {
  return (
    <label className={`${styles.checkbox} ${className}`}>
      <input className={styles.input} {...props} type="checkbox" />
      <span className={styles.face}>{children}</span>
    </label>
  );
}
