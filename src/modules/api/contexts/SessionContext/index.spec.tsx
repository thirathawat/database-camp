import { renderHook } from '@testing-library/react';
import { useContext, type ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { SessionStatus } from 'modules/api/constants';

describe('<SessionContext />', async () => {
  const MOCK_VALUE = { status: SessionStatus.Loading } as const;

  const { default: SessionContext, useSessionContext } = await import('.');

  function Provider({ children }: { children: ReactNode }) {
    return <SessionContext value={MOCK_VALUE}>{children}</SessionContext>;
  }

  describe('context', () => {
    it('should have no default value', () => {
      const { result } = renderHook(() => useContext(SessionContext));

      expect(result.current).toBeUndefined();
    });
  });

  describe('hook', () => {
    describe('provider is above', () => {
      it('should return the value of the provider', () => {
        const { result } = renderHook(() => useSessionContext(), {
          wrapper: Provider,
        });

        expect(result.current).toBe(MOCK_VALUE);
      });
    });

    describe('provider is missing', () => {
      it('should throw', () => {
        vi.spyOn(console, 'error').mockImplementation(() => {});

        expect(() => renderHook(() => useSessionContext())).toThrow(
          'the session needs a SessionProvider above it',
        );
      });
    });
  });
});
