import { render, screen } from '@testing-library/react';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Role, SessionStatus } from 'modules/api/constants';
import type { Session } from 'modules/api/types';

describe('<GuestOnly />', async () => {
  const useSessionContextSpy = vi.fn<() => Session>();
  vi.doMock('modules/api/contexts/SessionContext', () => ({
    useSessionContext: useSessionContextSpy,
  }));

  const { default: GuestOnly } = await import('.');

  const renderGuard = (address = '/login?destination=%2Fexams%3Fx%3D1') => {
    const router = createMemoryRouter(
      [
        {
          element: <GuestOnly />,
          children: [{ path: '/login', element: <p>ฟอร์ม</p> }],
        },
        { path: '*', element: <p>ที่อื่น</p> },
      ],
      { initialEntries: [address] },
    );
    render(<RouterProvider router={router} />);
    return router;
  };

  describe('person is signed out', () => {
    describe('display', () => {
      it('should show the page', () => {
        useSessionContextSpy.mockReturnValue({
          status: SessionStatus.SignedOut,
          wasDeliberate: false,
        });

        renderGuard();

        expect(screen.getByText('ฟอร์ม')).toBeDefined();
      });
    });
  });

  describe('person is signed in', () => {
    beforeEach(() => {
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
    });

    describe('display', () => {
      it('should lead to the page that was opened', () => {
        const router = renderGuard();

        expect(router.state.location.pathname).toBe('/exams');
        expect(router.state.location.search).toBe('?x=1');
        expect(router.state.historyAction).toBe('REPLACE');
      });

      it('should lead to the course otherwise', () => {
        const router = renderGuard('/login');

        expect(router.state.location.pathname).toBe('/course');
      });
    });
  });

  describe('session is not known yet', () => {
    describe('display', () => {
      it('should neither show the page nor leave it', () => {
        useSessionContextSpy.mockReturnValue({ status: SessionStatus.Loading });

        const router = renderGuard();

        expect(screen.queryByText('ฟอร์ม')).toBeNull();
        expect(router.state.location.pathname).toBe('/login');
      });
    });
  });
});
