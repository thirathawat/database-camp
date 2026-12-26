import { LOADING } from 'common/locales';
import useHasElapsed from './hooks/useHasElapsed';
import { LOADING_DELAY_MS } from './constants';
import styles from './styles.module.css';
import type { LoadingStatusProps } from './types';

export default function LoadingStatus({ className = '' }: LoadingStatusProps) {
  const isSlow = useHasElapsed(LOADING_DELAY_MS);

  // NOTE: Screen readers only announce text added to a region that exists.
  return (
    <div
      className={`${styles.loading} ${className}`}
      role="status"
      data-loading
    >
      {isSlow && LOADING}
    </div>
  );
}
