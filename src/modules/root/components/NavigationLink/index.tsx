import { Link, matchPath, useLocation } from 'react-router';
import styles from './styles.module.css';
import type { NavigationLinkProps } from './types';

/** One place of the main navigation, marked when the page is it or below it. */
export default function NavigationLink({
  label,
  address,
  Icon,
  childPaths,
}: NavigationLinkProps) {
  const { pathname } = useLocation();
  // NOTE: Matched rather than compared, so that a trailing slash is no matter.
  const isHere = matchPath(address, pathname) !== null;
  const isBelow = childPaths.some((child) => matchPath(child, pathname));

  return (
    <Link
      className={styles.item}
      to={address}
      aria-current={isHere ? 'page' : isBelow ? 'true' : undefined}
    >
      <Icon aria-hidden="true" />
      <span className={styles.label}>{label}</span>
    </Link>
  );
}
