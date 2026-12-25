import { render, screen } from '@testing-library/react';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { describe, expect, it, vi } from 'vitest';
import { Role, SessionStatus } from 'modules/api/constants';
import type { Session } from 'modules/api/types';

describe('<RequireAccount />', async () => {
  const useSessionContextSpy = vi.fn<() => Session>();
  vi.doMock('modules/api/contexts/SessionContext', () => ({
    useSessionContext: useSessionContextSpy,
  }));

  const { default: RequireAccount } = await import('.');

  const renderGuard = () => {
    const router = createMemoryRouter(
      [
        {
          element: <RequireAccount />,
          children: [{ path: '/lessons/:lessonId', element: <p>บทเรียน</p> }],
        },
        { path: '*', element: <p>ที่อื่น</p> },
      ],
      { initialEntries: ['/lessons/design-1?x=1#top'] },
    );
    render(<RouterProvider router={router} />);
    return router;
  };

  describe('person is signed in', () => {
    describe('display', () => {
      it('should show the page', () => {
        useSessionContextSpy.mockReturnValue({
          status: SessionStatus.SignedIn,
          account: {
            id: 'learner-1',
            name: 'Mint',
            email: 'mint@example.com',
            role: Role.Learner,
            points: 0,
          },
        });

        renderGuard();

        expect(screen.getByText('บทเรียน')).toBeDefined();
      });
    });
  });

  describe('person never signed in or the session ended', () => {
    describe('display', () => {
      it('should lead to signing in and remember the page', () => {
        useSessionContextSpy.mockReturnValue({
          status: SessionStatus.SignedOut,
          wasDeliberate: false,
        });

        const router = renderGuard();

        const { pathname, search } = router.state.location;
        expect(pathname).toBe('/login');
        expect(new URLSearchParams(search).get('destination')).toBe(
          '/lessons/design-1?x=1#top',
        );
        expect(router.state.historyAction).toBe('REPLACE');
      });
    });
  });

  describe('person signed out here', () => {
    describe('display', () => {
      it('should lead to the first page and forget the page', () => {
        useSessionContextSpy.mockReturnValue({
          status: SessionStatus.SignedOut,
          wasDeliberate: true,
        });

        const router = renderGuard();

        expect(router.state.location.pathname).toBe('/');
        expect(router.state.location.search).toBe('');
      });
    });
  });

  describe('session is not known yet', () => {
    describe('display', () => {
      it('should neither show the page nor leave it', () => {
        useSessionContextSpy.mockReturnValue({ status: SessionStatus.Loading });

        const router = renderGuard();

        expect(screen.queryByText('บทเรียน')).toBeNull();
        expect(router.state.location.pathname).toBe('/lessons/design-1');
      });
    });
  });
});
