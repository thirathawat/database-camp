import { ChevronDown } from 'lucide-react';
import fieldStyles from 'common/styles/field.module.css';
import styles from './styles.module.css';
import type { SelectProps } from './types';

export default function Select({ className = '', ...props }: SelectProps) {
  return (
    <span className={`${styles.box} ${className}`}>
      <select
        className={`${fieldStyles.control} ${styles.select}`}
        {...props}
      />
      <ChevronDown className={styles.arrow} size={18} aria-hidden="true" />
    </span>
  );
}
