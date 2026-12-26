import { Link } from 'react-router';
import PublicationStatus from 'modules/admin/components/PublicationStatus';
import styles from './styles.module.css';
import type { ContentRowProps } from './types';

/** One lesson or exam in the list, which leads to where it is edited. */
export default function ContentRow({
  to,
  Icon,
  name,
  isPublished,
}: ContentRowProps) {
  return (
    <li>
      <Link className={styles.row} to={to}>
        {Icon && <Icon size={20} aria-hidden="true" />}
        <span className={styles.name}>{name}</span>{' '}
        <PublicationStatus isPublished={isPublished} />
      </Link>
    </li>
  );
}
