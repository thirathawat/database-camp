import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Role, SessionStatus } from 'modules/api/constants';
import type { Session } from 'modules/api/types';
import type { MainNavigationProps } from 'modules/root/components/MainNavigation/types';

describe('<AppHeader />', async () => {
  const useSessionContextSpy = vi.fn<() => Session>();
  const MainNavigationSpy = vi.fn<(props: MainNavigationProps) => ReactNode>(
    () => <nav />,
  );
  vi.doMock('modules/api/contexts/SessionContext', () => ({
    useSessionContext: useSessionContextSpy,
  }));
  vi.doMock('modules/root/components/MainNavigation', () => ({
    default: MainNavigationSpy,
  }));
  const { default: AppHeader } = await import('.');

  const signedIn = {
    status: SessionStatus.SignedIn,
    account: {
      id: 'learner-1',
      name: 'Mint',
      email: 'mint@example.com',
      role: Role.Learner,
      points: 640,
    },
  } satisfies Session;

  const renderAt = (path: string, isNavigationHidden = false) =>
    render(<AppHeader isNavigationHidden={isNavigationHidden} />, {
      wrapper: ({ children }) => (
        <MemoryRouter initialEntries={[path]}>{children}</MemoryRouter>
      ),
    });

  const home = () =>
    screen.getByRole('link', { name: 'Database Camp' }).getAttribute('href');
  const signInLink = () => screen.queryByRole('link', { name: 'เข้าสู่ระบบ' });

  beforeEach(() => {
    useSessionContextSpy.mockReturnValue(signedIn);
  });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should lead to the course and show the points of the session', () => {
        renderAt('/leaderboard');

        expect(home()).toBe('/course');
        expect(screen.getByText('640 แต้ม')).toBeDefined();
        expect(MainNavigationSpy.mock.calls[0]?.[0]).toEqual({
          account: signedIn.account,
        });
        expect(signInLink()).toBeNull();
      });
    });
  });

  describe('a page hides the navigation', () => {
    describe('display', () => {
      it('should keep only the logo and the points', () => {
        renderAt('/exams/design-exam', true);

        expect(screen.queryByRole('navigation')).toBeNull();
        expect(screen.getByText('640 แต้ม')).toBeDefined();
      });
    });
  });

  describe('person is signed out', () => {
    beforeEach(() => {
      useSessionContextSpy.mockReturnValue({
        status: SessionStatus.SignedOut,
        wasDeliberate: false,
      });
    });

    describe('display', () => {
      it('should offer signing in without navigation or points', () => {
        renderAt('/nowhere');

        expect(home()).toBe('/');
        expect(signInLink()?.getAttribute('href')).toBe('/login');
        expect(screen.queryByRole('navigation')).toBeNull();
        expect(screen.queryByText(/แต้ม/)).toBeNull();
      });

      it.each(['/login', '/register', '/login/', '/register/'])(
        'should not offer it again on %s',
        (path) => {
          renderAt(path);

          expect(signInLink()).toBeNull();
        },
      );
    });
  });

  describe('session is loading', () => {
    describe('display', () => {
      it('should offer nothing but the logo', () => {
        useSessionContextSpy.mockReturnValue({ status: SessionStatus.Loading });

        renderAt('/course');

        expect(screen.getAllByRole('link')).toHaveLength(1);
        expect(screen.queryByRole('navigation')).toBeNull();
      });
    });
  });
});
