import * as locales from './locales';
import styles from './styles.module.css';
import type { PublicationStatusProps } from './types';

/** Says whether learners can see a lesson or exam. */
export default function PublicationStatus({
  isPublished,
}: PublicationStatusProps) {
  return (
    <span
      className={`${styles.status} ${isPublished ? styles.published : styles.draft}`}
    >
      {isPublished ? locales.PUBLISHED : locales.DRAFT}
    </span>
  );
}
