import { CircleCheck } from 'lucide-react';
import styles from './styles.module.css';
import type { ProgressMarkerProps } from './types';

/** The number of a lesson or an activity, or a check mark once it is done. */
export default function ProgressMarker({
  number,
  doneLabel,
}: ProgressMarkerProps) {
  return doneLabel ? (
    <CircleCheck className={styles.check} role="img" aria-label={doneLabel} />
  ) : (
    <span className={styles.number} aria-hidden="true">
      {number}
    </span>
  );
}
