import { Link } from 'react-router';
import styles from 'common/styles/button.module.css';
import type { ButtonLinkProps } from './types';

export default function ButtonLink({
  className = '',
  variant = 'main',
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      className={`${styles.button} ${styles[variant]} ${className}`}
      {...props}
    />
  );
}
