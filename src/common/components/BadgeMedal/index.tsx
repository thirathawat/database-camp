import { Award } from 'lucide-react';
import styles from './styles.module.css';

/** The mark of a badge. The name of the badge has to be there in words. */
export default function BadgeMedal() {
  return (
    <span className={styles.medal}>
      <Award aria-hidden="true" />
    </span>
  );
}
