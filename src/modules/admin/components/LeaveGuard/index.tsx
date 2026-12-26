import { useEffect } from 'react';
import { useBlocker } from 'react-router';
import ConfirmDialog from 'modules/admin/components/ConfirmDialog';
import * as locales from './locales';
import type { LeaveGuardProps } from './types';

/** Asks before the page is left while something on it is not saved. */
export default function LeaveGuard({ isActive, scope }: LeaveGuardProps) {
  const blocker = useBlocker(
    ({ currentLocation, nextLocation: { pathname } }) =>
      isActive &&
      pathname !== currentLocation.pathname &&
      !(scope && `${pathname}/`.startsWith(`${scope}/`)),
  );

  useEffect(() => {
    if (!isActive) {
      return;
    }
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isActive]);

  // It was saved while the question was open.
  useEffect(() => {
    if (!isActive && blocker.state === 'blocked') {
      blocker.proceed();
    }
  }, [isActive, blocker]);

  if (!isActive || blocker.state !== 'blocked') {
    return null;
  }
  return (
    <ConfirmDialog
      title={locales.TITLE}
      confirmLabel={locales.LEAVE}
      closeLabel={locales.STAY}
      onConfirm={blocker.proceed}
      onClose={blocker.reset}
    >
      {locales.LOSS}
    </ConfirmDialog>
  );
}
