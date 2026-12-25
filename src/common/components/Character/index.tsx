import styles from './styles.module.css';
import type { CharacterProps } from './types';

/** Decorative: the words beside it have to say everything. */
export default function Character({ mood, className = '' }: CharacterProps) {
  const isSmiling = mood === 'smile';

  return (
    <svg
      className={`${styles.character} ${className}`}
      viewBox="-6 0 132 142"
      aria-hidden="true"
    >
      <path className={styles.legs} d="M44 126v10M76 126v10" />
      <path
        className={styles.arms}
        d={
          isSmiling
            ? 'M12 82q-14 4-12 -12M108 82q14 4 12 -16'
            : 'M12 82q-14 4-12 18M108 82q14 4 12 18'
        }
      />
      <path
        className={styles.lowDisk}
        d="M10 90v20c0 11 22 20 50 20s50-9 50-20v-22z"
      />
      <path
        className={styles.middleDisk}
        d="M10 66v26c0 11 22 20 50 20s50-9 50-20v-32z"
      />
      <path
        className={styles.highDisk}
        d="M10 24v44c0 11 22 20 50 20s50-9 50-20v-44z"
      />
      <ellipse className={styles.lid} cx="60" cy="24" rx="50" ry="19" />
      <g className={styles.face}>
        <circle cx="42" cy="60" r="5.5" />
        <circle cx="78" cy="60" r="5.5" />
        {isSmiling ? (
          <path className={styles.smile} d="M50 74q10 10 20 0" />
        ) : (
          <circle cx="60" cy="77" r="4" />
        )}
      </g>
    </svg>
  );
}
