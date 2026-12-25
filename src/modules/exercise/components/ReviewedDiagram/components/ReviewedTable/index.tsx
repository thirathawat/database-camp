import ReviewedColumn from './components/ReviewedColumn';
import styles from './styles.module.css';
import type { ReviewedTableProps } from './types';

export default function ReviewedTable({ table }: ReviewedTableProps) {
  return (
    <div className={styles.card}>
      <h3>{table.name}</h3>
      <ul className={styles.columns}>
        {table.columns.map((column) => (
          <ReviewedColumn key={column.name} column={column} />
        ))}
      </ul>
    </div>
  );
}
