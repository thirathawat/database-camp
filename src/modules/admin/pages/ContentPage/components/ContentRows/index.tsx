import styles from './styles.module.css';
import type { ContentRowsProps } from './types';

/** The lessons or the exams of one group. */
export default function ContentRows({ label, children }: ContentRowsProps) {
  return (
    <ul className={styles.rows} aria-label={label}>
      {children}
    </ul>
  );
}
