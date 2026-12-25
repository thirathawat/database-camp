import { Navigate, Outlet, useLocation } from 'react-router';
import { SessionStatus } from 'modules/api/constants';
import { useSessionContext } from 'modules/api/contexts/SessionContext';
import { SitePath } from 'modules/root/paths';
import getDestination from 'modules/root/utils/getDestination';

/**
 * Pages for people without a session. Signing in on one of them leads to the
 * page that was opened, else to the course.
 */
export default function GuestOnly() {
  const session = useSessionContext();
  const { search } = useLocation();

  if (session.status === SessionStatus.SignedIn) {
    return <Navigate to={getDestination(search) ?? SitePath.Course} replace />;
  }
  return session.status === SessionStatus.SignedOut ? <Outlet /> : null;
}
