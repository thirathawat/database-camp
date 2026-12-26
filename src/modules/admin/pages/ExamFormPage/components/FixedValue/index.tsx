import styles from './styles.module.css';
import type { FixedValueProps } from './types';

/** Stands in place of a field whose value can no longer change. */
export default function FixedValue({
  label,
  children,
  reason,
}: FixedValueProps) {
  return (
    <div className={styles.item}>
      <dl className={styles.item}>
        <dt className={styles.label}>{label}</dt>
        <dd className={styles.value}>{children}</dd>
      </dl>
      {reason && <p className={styles.reason}>{reason}</p>}
    </div>
  );
}
