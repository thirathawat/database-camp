import { CircleAlert } from 'lucide-react';
import { useRef } from 'react';
import Button from 'common/components/Button';
import useFocusHandover from 'common/hooks/useFocusHandover';
import { RETRY, RETRYING } from 'common/locales';
import styles from './styles.module.css';
import type { FailedStatusProps } from './types';

/**
 * Says what could not be loaded and offers to try again. A part of a page that
 * can fail needs a root element of its own, where the focus stays when the
 * failure is gone.
 */
export default function FailedStatus({
  message,
  onRetry,
  isRetrying,
  className = '',
}: FailedStatusProps) {
  const ref = useRef<HTMLDivElement>(null);
  useFocusHandover(ref);

  return (
    <div className={`${styles.failed} ${className}`} ref={ref} role="alert">
      <p className={styles.message}>
        <CircleAlert aria-hidden="true" />
        {message}
      </p>
      <Button
        variant="soft"
        workingLabel={isRetrying ? RETRYING : undefined}
        onClick={onRetry}
      >
        {RETRY}
      </Button>
    </div>
  );
}
