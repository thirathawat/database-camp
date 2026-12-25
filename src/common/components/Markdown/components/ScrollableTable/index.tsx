import { TABLE } from 'common/locales';
import styles from './styles.module.css';
import type { ScrollableTableProps } from './types';

/** A wide table scrolls by itself, so the page never scrolls sideways. */
export default function ScrollableTable({ children }: ScrollableTableProps) {
  return (
    <div className={styles.area} role="region" aria-label={TABLE} tabIndex={0}>
      <table className={styles.table}>{children}</table>
    </div>
  );
}
