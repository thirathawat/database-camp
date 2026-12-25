import styles from './styles.module.css';
import type { ChoiceProps } from './types';

export default function Choice({
  children,
  className = '',
  ...props
}: ChoiceProps) {
  return (
    <label className={`${styles.choice} ${className}`}>
      <input className={styles.input} {...props} />
      <span className={styles.text}>{children}</span>
    </label>
  );
}
