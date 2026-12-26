import { Suspense } from 'react';
import { Outlet } from 'react-router';
import LoadingStatus from 'common/components/LoadingStatus';
import { Role, SessionStatus } from 'modules/api/constants';
import { useSessionContext } from 'modules/api/contexts/SessionContext';
import AdminsOnlyPage from 'modules/root/pages/AdminsOnlyPage';

/**
 * Pages of admins, below `RequireAccount`. Their code is loaded when one is
 * opened, because no learner needs it.
 */
export default function RequireAdmin() {
  const session = useSessionContext();

  if (session.status !== SessionStatus.SignedIn) {
    return null;
  }
  if (session.account.role !== Role.Admin) {
    return <AdminsOnlyPage />;
  }
  return (
    <Suspense fallback={<LoadingStatus />}>
      <Outlet />
    </Suspense>
  );
}
