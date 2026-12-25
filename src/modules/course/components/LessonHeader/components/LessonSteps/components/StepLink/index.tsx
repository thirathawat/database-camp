import { Link } from 'react-router';
import styles from './styles.module.css';
import type { StepLinkProps } from './types';

/** One step of a lesson, as a pill. */
export default function StepLink({
  to,
  isCurrent,
  marker,
  children,
}: StepLinkProps) {
  return (
    <Link
      className={styles.step}
      to={to}
      aria-current={isCurrent ? 'step' : undefined}
    >
      {marker} <span>{children}</span>
    </Link>
  );
}
