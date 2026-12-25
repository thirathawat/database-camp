import Character from 'common/components/Character';
import { ICON_MAPPER, MOOD_MAPPER } from './mappers';
import styles from './styles.module.css';
import type { ResultPanelProps } from './types';

/**
 * How an answer or an exam turned out. A result that appears while the page is
 * open goes in a region with `role="status"` that was there before it, so that
 * screen readers announce it.
 */
export default function ResultPanel({
  kind,
  children,
  className = '',
  ref,
}: ResultPanelProps) {
  const Icon = ICON_MAPPER[kind];
  const mood = MOOD_MAPPER[kind];

  return (
    <p
      ref={ref}
      className={`${styles.panel} ${styles[kind]} ${className}`}
      tabIndex={-1}
    >
      {mood && <Character className={styles.character} mood={mood} />}
      <Icon className={styles.icon} aria-hidden="true" />
      <span className={styles.words}>{children}</span>
    </p>
  );
}
