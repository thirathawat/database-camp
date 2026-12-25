import styles from './styles.module.css';
import type { DiskProps } from './types';

export default function Disk({ top, isFilled }: DiskProps) {
  return (
    <g className={isFilled ? styles.filled : ''}>
      <path d={`M4 ${top}v20a26 8 0 0 0 52 0v-20`} />
      <ellipse cx="30" cy={top} rx="26" ry="8" />
    </g>
  );
}
