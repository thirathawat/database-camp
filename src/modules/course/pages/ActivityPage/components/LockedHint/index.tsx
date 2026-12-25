import { Lock } from 'lucide-react';
import {
  hintName,
  lockedHint,
} from 'modules/course/pages/ActivityPage/locales';
import styles from './styles.module.css';
import type { LockedHintProps } from './types';

/** A hint that cannot be opened before the one above it. */
export default function LockedHint({ number, cost }: LockedHintProps) {
  return (
    <div className={styles.hint}>
      <h3>{hintName(number)}</h3>
      <p className={styles.rule}>
        <Lock aria-hidden="true" />
        {lockedHint({ cost, number })}
      </p>
    </div>
  );
}
