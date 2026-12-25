import { CircleAlert } from 'lucide-react';
import Button from 'common/components/Button';
import { RETRY } from 'common/locales';
import styles from './styles.module.css';
import type { FailedStatusProps } from './types';

export default function FailedStatus({
  message,
  onRetry,
  className = '',
}: FailedStatusProps) {
  return (
    <div className={`${styles.failed} ${className}`} role="alert">
      <p className={styles.message}>
        <CircleAlert aria-hidden="true" />
        {message}
      </p>
      <Button variant="soft" onClick={onRetry}>
        {RETRY}
      </Button>
    </div>
  );
}
