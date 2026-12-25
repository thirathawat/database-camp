import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Role, SessionStatus } from 'modules/api/constants';
import type { Session } from 'modules/api/types';

describe('useDiscardDraftsOnSignOut()', async () => {
  const removeAllSpy = vi.fn();
  const useSessionContextSpy = vi.fn<() => Session>();
  vi.doMock('modules/api/contexts/SessionContext', () => ({
    useSessionContext: useSessionContextSpy,
  }));
  vi.doMock('modules/exam/utils/draftStorage', () => ({
    default: { removeAll: removeAllSpy },
  }));

  const { default: useDiscardDraftsOnSignOut } = await import('.');

  describe('person signed out here', () => {
    it('should remove the answers of the tab', () => {
      useSessionContextSpy.mockReturnValue({
        status: SessionStatus.SignedOut,
        wasDeliberate: true,
      });

      renderHook(() => useDiscardDraftsOnSignOut());

      expect(removeAllSpy).toHaveBeenCalledOnce();
    });
  });

  describe.each<{ name: string; session: Session }>([
    {
      name: 'ended',
      session: { status: SessionStatus.SignedOut, wasDeliberate: false },
    },
    { name: 'loading', session: { status: SessionStatus.Loading } },
    {
      name: 'signed in',
      session: {
        status: SessionStatus.SignedIn,
        account: {
          id: 'learner-1',
          name: 'Mint',
          email: 'mint@example.com',
          role: Role.Learner,
          points: 0,
        },
      },
    },
  ])('session is $name', ({ session }) => {
    it('should keep the answers', () => {
      useSessionContextSpy.mockReturnValue(session);

      renderHook(() => useDiscardDraftsOnSignOut());

      expect(removeAllSpy).not.toHaveBeenCalled();
    });
  });
});
