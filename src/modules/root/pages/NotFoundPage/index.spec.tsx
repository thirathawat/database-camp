import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { Role, SessionStatus } from 'modules/api/constants';
import type { Session } from 'modules/api/types';

describe('<NotFoundPage />', async () => {
  const useSessionContextSpy = vi.fn<() => Session>();
  vi.doMock('modules/api/contexts/SessionContext', () => ({
    useSessionContext: useSessionContextSpy,
  }));
  const { default: NotFoundPage } = await import('.');

  const account = {
    id: 'learner-1',
    name: 'Mint',
    email: 'mint@example.com',
    role: Role.Learner,
    points: 0,
  };

  describe.each`
    status                     | name             | href
    ${SessionStatus.SignedIn}  | ${'ไปที่คอร์สเรียน'} | ${'/course'}
    ${SessionStatus.SignedOut} | ${'ไปหน้าแรก'}    | ${'/'}
  `('status = $status', ({ status, name, href }) => {
    describe('display', () => {
      it('should say that there is no such page and lead on', () => {
        useSessionContextSpy.mockReturnValue({
          status,
          account,
        } as Session);

        render(<NotFoundPage />, { wrapper: MemoryRouter });

        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
          'ไม่พบหน้านี้',
        );
        expect(screen.getByText('ไม่มีหน้าตามที่อยู่นี้')).toBeDefined();
        expect(screen.getByRole('link', { name }).getAttribute('href')).toBe(
          href,
        );
      });
    });
  });
});
