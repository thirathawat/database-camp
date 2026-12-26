import { useState, type MouseEvent } from 'react';
import { Outlet, useLocation } from 'react-router';
import FailedStatus from 'common/components/FailedStatus';
import LoadingStatus from 'common/components/LoadingStatus';
import { SessionStatus } from 'modules/api/constants';
import { useSessionContext } from 'modules/api/contexts/SessionContext';
import useDiscardDraftsOnSignOut from 'modules/exam/hooks/useDiscardDraftsOnSignOut';
import * as locales from 'modules/root/locales';
import AppHeader from 'modules/root/components/AppHeader';
import { MAIN_CONTENT_ID } from './constants';
import useIsNavigationHidden from './hooks/useIsNavigationHidden';
import usePageHeading from './hooks/usePageHeading';
import useScrollRestoration from './hooks/useScrollRestoration';
import styles from './styles.module.css';

/** The frame of every page. A page is rendered once the session is known. */
export default function Shell() {
  const session = useSessionContext();
  const location = useLocation();
  const { pathname } = location;
  const [main, setMain] = useState<HTMLElement | null>(null);
  useScrollRestoration({ main, location });
  usePageHeading({ main, pathname });
  useDiscardDraftsOnSignOut();
  const isNavigationHidden = useIsNavigationHidden(main);

  // NOTE: Following the link would change the address and count as a new page.
  const handleSkipClick = (event: MouseEvent) => {
    event.preventDefault();
    main?.focus();
  };

  return (
    <>
      <a
        className={styles.skipLink}
        href={`#${MAIN_CONTENT_ID}`}
        onClick={handleSkipClick}
      >
        {locales.SKIP_TO_CONTENT}
      </a>
      <AppHeader isNavigationHidden={isNavigationHidden} />
      <main
        className={styles.main}
        id={MAIN_CONTENT_ID}
        ref={setMain}
        tabIndex={-1}
      >
        {session.status === SessionStatus.Loading && <LoadingStatus />}
        {session.status === SessionStatus.Failed && (
          <FailedStatus
            message={locales.ACCOUNT_FAILED}
            onRetry={session.retry}
            isRetrying={session.isRetrying}
          />
        )}
        {(session.status === SessionStatus.SignedIn ||
          session.status === SessionStatus.SignedOut) && <Outlet />}
      </main>
    </>
  );
}
