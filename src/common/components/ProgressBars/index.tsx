import styles from './styles.module.css';
import type { ProgressBarsProps } from './types';

/** One bar for each step. The count has to be there in words. */
export default function ProgressBars({
  doneCount,
  totalCount,
  className = '',
}: ProgressBarsProps) {
  const steps = Array.from({ length: totalCount }, (_, index) => index + 1);

  return (
    <span className={`${styles.bars} ${className}`} aria-hidden="true">
      {steps.map((step) => (
        <span
          key={step}
          className={`${styles.bar} ${step <= doneCount ? styles.filled : ''}`}
        />
      ))}
    </span>
  );
}
