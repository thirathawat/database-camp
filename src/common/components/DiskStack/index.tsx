import Disk from './components/Disk';
import { DISK_TOPS } from './constants';
import styles from './styles.module.css';
import type { DiskStackProps } from './types';

/** The stack of disks of the logo. It is hidden from screen readers. */
export default function DiskStack({
  filledCount,
  className = '',
}: DiskStackProps) {
  return (
    <svg
      className={`${styles.stack} ${className}`}
      viewBox="0 0 60 80"
      aria-hidden="true"
    >
      {DISK_TOPS.map((top, position) => (
        <Disk key={top} top={top} isFilled={position < filledCount} />
      ))}
    </svg>
  );
}
