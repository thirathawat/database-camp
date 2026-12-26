import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { ELEMENT_ID } from 'modules/exam/pages/ExamPage/keys';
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
    it('should take the learner to that answer, all of it in view', () => {
      const item = document.body.appendChild(document.createElement('div'));
      onTestFinished(() => item.remove());
      item.id = ELEMENT_ID.reviewItem(3);
      item.tabIndex = -1;
      const scrollSpy = vi.spyOn(item, 'scrollIntoView');
      const result = renderGuard({ refusedNumber: 3 });

      act(() => result.current.submit());

      expect(document.activeElement).toBe(item);
      expect(scrollSpy).toHaveBeenCalledOnce();
    });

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
