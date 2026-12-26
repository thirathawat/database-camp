import { render, screen } from '@testing-library/react';
import { lazy } from 'react';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { describe, expect, it, vi } from 'vitest';
import { Role, SessionStatus } from 'modules/api/constants';
import type { Session } from 'modules/api/types';

describe('<RequireAdmin />', async () => {
  const useSessionContextSpy = vi.fn<() => Session>();
  vi.doMock('modules/api/contexts/SessionContext', () => ({
    useSessionContext: useSessionContextSpy,
  }));
  vi.doMock('common/components/LoadingStatus', () => ({
    default: () => <p>กำลังโหลด</p>,
  }));

  const { default: RequireAdmin } = await import('.');

  const loadSpy = vi.fn(async () => ({ default: () => <p>งานของผู้ดูแล</p> }));

  const renderAs = (role: Role) => {
    const Page = lazy(loadSpy);
    useSessionContextSpy.mockReturnValue({
      status: SessionStatus.SignedIn,
      account: {
        id: 'person-1',
        name: 'Mint',
        email: 'mint@example.com',
        role,
        points: 0,
      },
    });
    const router = createMemoryRouter([
      {
        element: <RequireAdmin />,
        children: [{ path: '/', element: <Page /> }],
      },
    ]);
    render(<RouterProvider router={router} />);
  };

  describe('person is an admin', () => {
    describe('display', () => {
      it('should show the page once its code is loaded', async () => {
        renderAs(Role.Admin);

        expect(screen.getByText('กำลังโหลด')).toBeDefined();
        expect(await screen.findByText('งานของผู้ดูแล')).toBeDefined();
      });
    });
  });

  describe('person is a learner', () => {
    describe('display', () => {
      it('should say who the page is for without loading it', () => {
        renderAs(Role.Learner);

        expect(
          screen.getByRole('heading', { level: 1, name: 'หน้านี้สำหรับผู้ดูแล' }),
        ).toBeDefined();
        expect(loadSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('session ended', () => {
    describe('display', () => {
      it('should show nothing while the guard above leads to signing in', () => {
        useSessionContextSpy.mockReturnValue({
          status: SessionStatus.SignedOut,
          wasDeliberate: false,
        });
        const router = createMemoryRouter([
          { path: '/', element: <RequireAdmin /> },
        ]);

        const { container } = render(<RouterProvider router={router} />);

        expect(container.textContent).toBe('');
      });
    });
  });
});
