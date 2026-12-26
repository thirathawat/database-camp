import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { Role, SessionStatus } from 'modules/api/constants';
import type { Session } from 'modules/api/types';

describe('<WayToSignIn />', async () => {
  const useSessionContextSpy = vi.fn<() => Session>();
  vi.doMock('modules/api/contexts/SessionContext', () => ({
    useSessionContext: useSessionContextSpy,
  }));
  vi.doMock('modules/account/components/SignOutButton', () => ({
    default: () => <button type="button">ออกจากระบบ</button>,
  }));

  const { default: WayToSignIn } = await import('.');

  const signedIn: Session = {
    status: SessionStatus.SignedIn,
    account: {
      id: 'learner-1',
      name: 'Mint',
      email: 'mint@example.com',
      role: Role.Learner,
      points: 10,
    },
  };
  const signedOut: Session = {
    status: SessionStatus.SignedOut,
    wasDeliberate: true,
  };

  const renderWay = () => render(<WayToSignIn />, { wrapper: MemoryRouter });

  const link = () => screen.queryByRole('link', { name: 'เข้าสู่ระบบ' });
  const signOutButton = () =>
    screen.queryByRole('button', { name: 'ออกจากระบบ' });
  const signOutFirst = () =>
    screen.queryByText(
      'คุณยังอยู่ในระบบ ต้องออกจากระบบก่อน จึงจะเข้าสู่ระบบด้วยรหัสผ่านใหม่ได้',
    );

  describe('person is signed out', () => {
    beforeEach(() => {
      useSessionContextSpy.mockReturnValue(signedOut);
    });

    describe('display', () => {
      it('should link to signing in and leave the focus', () => {
        renderWay();

        expect(link()?.getAttribute('href')).toBe('/login');
        expect(signOutFirst()).toBeNull();
        expect(signOutButton()).toBeNull();
        expect(document.activeElement).toBe(document.body);
      });
    });
  });

  describe('person is signed in', () => {
    beforeEach(() => {
      useSessionContextSpy.mockReturnValue(signedIn);
    });

    describe('display', () => {
      it('should ask to sign out first, with the way to, instead of the link', () => {
        renderWay();

        expect(signOutFirst()).not.toBeNull();
        expect(signOutButton()).not.toBeNull();
        expect(link()).toBeNull();
      });
    });

    describe('event', () => {
      it('should link to signing in once signed out, and go to the link', () => {
        const { rerender } = renderWay();
        signOutButton()?.focus();

        useSessionContextSpy.mockReturnValue(signedOut);
        rerender(<WayToSignIn />);

        expect(signOutFirst()).toBeNull();
        expect(signOutButton()).toBeNull();
        expect(document.activeElement).toBe(link());
      });

      it('should leave the focus with a person who moved on meanwhile', () => {
        const elsewhere = document.body.appendChild(
          document.createElement('button'),
        );
        onTestFinished(() => elsewhere.remove());
        const { rerender } = renderWay();
        elsewhere.focus();

        useSessionContextSpy.mockReturnValue(signedOut);
        rerender(<WayToSignIn />);

        expect(link()).not.toBeNull();
        expect(document.activeElement).toBe(elsewhere);
      });
    });
  });
});
