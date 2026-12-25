import styles from './styles.module.css';
import type { PanelProps } from './types';

export default function Panel({
  className = '',
  variant = 'work',
  ...props
}: PanelProps) {
  return (
    <section
      className={`${styles.panel} ${styles[variant]} ${className}`}
      {...props}
    />
  );
}
