import { Navigate, Outlet, useLocation } from 'react-router';
import { SessionStatus } from 'modules/api/constants';
import { useSessionContext } from 'modules/api/contexts/SessionContext';
import { SiteQueryKey } from 'modules/root/keys';
import { SitePath } from 'modules/root/paths';

/** Pages that need an account. Without one they lead to signing in. */
export default function RequireAccount() {
  const session = useSessionContext();
  const { pathname, search, hash } = useLocation();

  if (session.status === SessionStatus.SignedIn) {
    return <Outlet />;
  }
  if (session.status !== SessionStatus.SignedOut) {
    return null;
  }
  // Whoever signs in next must not land on the page of the one who left.
  if (session.wasDeliberate) {
    return <Navigate to={SitePath.Welcome} replace />;
  }
  const query = new URLSearchParams({
    [SiteQueryKey.Destination]: `${pathname}${search}${hash}`,
  });
  return <Navigate to={`${SitePath.SignIn}?${query}`} replace />;
}
