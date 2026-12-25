import { Link, matchPath, useLocation } from 'react-router';
import ButtonLink from 'common/components/ButtonLink';
import Logo from 'common/components/Logo';
import { SessionStatus } from 'modules/api/constants';
import { useSessionContext } from 'modules/api/contexts/SessionContext';
import * as locales from 'modules/root/locales';
import MainNavigation from 'modules/root/components/MainNavigation';
import { SitePath } from 'modules/root/paths';
import styles from './styles.module.css';
import type { AppHeaderProps } from './types';

export default function AppHeader({ isNavigationHidden }: AppHeaderProps) {
  const session = useSessionContext();
  const { pathname } = useLocation();
  const account =
    session.status === SessionStatus.SignedIn ? session.account : undefined;
  // The forms of those two pages already lead to each other.
  const isSignInOffered =
    session.status === SessionStatus.SignedOut &&
    !matchPath(SitePath.SignIn, pathname) &&
    !matchPath(SitePath.Register, pathname);

  return (
    <header className={styles.header}>
      <Link
        className={styles.home}
        to={account ? SitePath.Course : SitePath.Welcome}
      >
        <Logo />
      </Link>
      {account && !isNavigationHidden && (
        <MainNavigation learnerId={account.id} />
      )}
      {account && (
        <p className={styles.end}>{locales.points(account.points)}</p>
      )}
      {isSignInOffered && (
        <ButtonLink className={styles.end} variant="soft" to={SitePath.SignIn}>
          {locales.SIGN_IN}
        </ButtonLink>
      )}
    </header>
  );
}
