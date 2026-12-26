import { CircleAlert } from 'lucide-react';
import styles from './styles.module.css';
import type { FieldErrorProps } from './types';

/** Says beside a control what is wrong with its value. */
export default function FieldError({ id, children }: FieldErrorProps) {
  return (
    <p className={styles.error} id={id}>
      <CircleAlert size={20} aria-hidden="true" />
      {children}
    </p>
  );
}
