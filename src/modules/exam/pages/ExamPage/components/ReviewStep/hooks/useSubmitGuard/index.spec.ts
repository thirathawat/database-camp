import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { UseSubmitGuardParams } from './types';

describe('useSubmitGuard()', async () => {
  const { default: useSubmitGuard } = await import('.');

  const onSubmitSpy = vi.fn();
  const renderGuard = (params: Partial<UseSubmitGuardParams>) =>
    renderHook(() =>
      useSubmitGuard({
        needsConfirmation: false,
        onSubmit: onSubmitSpy,
        ...params,
      }),
    ).result;

  describe('normal behavior', () => {
    it('should send at once', () => {
      const result = renderGuard({});

      act(() => result.current.submit());

      expect(onSubmitSpy).toHaveBeenCalledOnce();
      expect(result.current.isConfirming).toBe(false);
    });
  });

  describe('confirmation is needed', () => {
    it('should send after it was given', () => {
      const result = renderGuard({ needsConfirmation: true });

      act(() => result.current.submit());
      expect(result.current.isConfirming).toBe(true);
      expect(onSubmitSpy).not.toHaveBeenCalled();
      act(() => result.current.confirm());

      expect(result.current.isConfirming).toBe(false);
      expect(onSubmitSpy).toHaveBeenCalledOnce();
    });

    it('should send nothing when cancelled', () => {
      const result = renderGuard({ needsConfirmation: true });

      act(() => result.current.submit());
      act(() => result.current.cancel());

      expect(result.current.isConfirming).toBe(false);
      expect(onSubmitSpy).not.toHaveBeenCalled();
    });

    it('should send again without asking', () => {
      const result = renderGuard({ needsConfirmation: true });

      act(() => result.current.sendAgain());

      expect(onSubmitSpy).toHaveBeenCalledOnce();
      expect(result.current.isConfirming).toBe(false);
    });
  });

  describe('an answer would be refused', () => {
    it.each(['submit', 'sendAgain'] as const)(
      'should not send by %s()',
      (action) => {
        const result = renderGuard({
          refusedNumber: 3,
          needsConfirmation: true,
        });

        act(() => result.current[action]());

        expect(result.current.isBlocked).toBe(true);
        expect(result.current.isConfirming).toBe(false);
        expect(onSubmitSpy).not.toHaveBeenCalled();
      },
    );
  });
});
