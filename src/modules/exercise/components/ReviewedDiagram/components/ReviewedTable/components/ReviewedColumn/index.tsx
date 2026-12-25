import { KEYS } from 'modules/exercise/constants';
import styles from './styles.module.css';
import type { ReviewedColumnProps } from './types';

export default function ReviewedColumn({ column }: ReviewedColumnProps) {
  return (
    <li className={styles.column}>
      <span className={styles.columnName}>{column.name}</span>
      {KEYS.map(
        ({ mark, short }) =>
          column[mark] && (
            <span key={mark} className={styles.key}>
              {short}
            </span>
          ),
      )}
    </li>
  );
}
