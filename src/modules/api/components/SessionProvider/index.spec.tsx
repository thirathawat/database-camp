import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SessionStatus } from 'modules/api/constants';

describe('<SessionProvider />', async () => {
  const useSessionStateSpy = vi.fn();
  vi.doMock('./hooks/useSessionState', () => ({
    default: useSessionStateSpy,
  }));

  const { useSessionContext } =
    await import('modules/api/contexts/SessionContext');
  const { default: SessionProvider } = await import('.');

  function Status() {
    return <p>{useSessionContext().status}</p>;
  }

  describe('normal behavior', () => {
    describe('display', () => {
      it('should give the session state to what is inside it', () => {
        useSessionStateSpy.mockReturnValue({
          status: SessionStatus.SignedOut,
          wasDeliberate: false,
        });

        render(
          <SessionProvider>
            <Status />
          </SessionProvider>,
        );

        expect(screen.getByText('signedOut')).toBeDefined();
      });
    });
  });
});
