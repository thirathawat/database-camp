import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

describe('<App />', async () => {
  vi.doMock('modules/api/components/SessionProvider', () => ({
    default: ({ children }: { children: ReactNode }) => (
      <div data-testid="session">{children}</div>
    ),
  }));
  vi.doMock('modules/root/routes', () => ({
    default: [{ path: '/leaderboard', element: <p>อันดับ</p> }],
  }));

  const { default: App } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should route the address of the browser inside the session', () => {
        window.history.replaceState(null, '', '/leaderboard');

        render(<App />);

        expect(
          screen.getByTestId('session').contains(screen.getByText('อันดับ')),
        ).toBe(true);
      });
    });
  });
});
