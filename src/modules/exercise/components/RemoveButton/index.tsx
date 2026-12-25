import { X } from 'lucide-react';
import Button from 'common/components/Button';
import styles from './styles.module.css';
import type { RemoveButtonProps } from './types';

export default function RemoveButton(props: RemoveButtonProps) {
  return (
    <Button className={styles.remove} variant="soft" {...props}>
      <X size={20} aria-hidden="true" />
    </Button>
  );
}
