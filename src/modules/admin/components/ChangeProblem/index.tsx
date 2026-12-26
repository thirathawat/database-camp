import { CircleAlert } from 'lucide-react';
import styles from './styles.module.css';
import type { ChangeProblemProps } from './types';

/** Says why a change of the content failed, or may have failed. */
export default function ChangeProblem({ children }: ChangeProblemProps) {
  return (
    <p className={styles.problem} role="alert">
      <CircleAlert aria-hidden="true" />
      {children}
    </p>
  );
}
