import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router';
import styles from './styles.module.css';
import type { BackLinkProps } from './types';

/** Leads to the page above, from the top of a page. */
export default function BackLink({ to, children }: BackLinkProps) {
  return (
    <Link className={styles.back} to={to}>
      <ArrowLeft aria-hidden="true" />
      {children}
    </Link>
  );
}
