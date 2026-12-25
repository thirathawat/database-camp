import Character from 'common/components/Character';
import styles from './styles.module.css';
import type { EmptyStatusProps } from './types';

export default function EmptyStatus({
  children,
  className = '',
}: EmptyStatusProps) {
  return (
    <div className={`${styles.empty} ${className}`}>
      <Character mood="smile" />
      <div>{children}</div>
    </div>
  );
}
