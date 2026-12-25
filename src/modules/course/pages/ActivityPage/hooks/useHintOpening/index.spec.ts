import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LocalProblemCode, RefusalCode } from 'modules/api/constants';
import type { OpenHintParams } from 'modules/api/services/openHint/types';
import type { OpenedHint } from 'modules/api/types';
import ApiError from 'modules/api/utils/ApiError';
import getProblem from 'modules/api/utils/getProblem';
import { RequestKind } from 'modules/course/constants';
import type { ExclusiveRequest } from 'modules/course/hooks/useExclusiveRequest/types';

describe('useHintOpening()', async () => {
  const openHintSpy = vi.fn<(params: OpenHintParams) => Promise<OpenedHint>>();
  const refreshPointsSpy = vi.fn<() => Promise<void>>();
  vi.doMock('modules/api/services/openHint', () => ({ default: openHintSpy }));
  vi.doMock('modules/api/services/refreshPoints', () => ({
    default: refreshPointsSpy,
  }));

  const { default: useHintOpening } = await import('.');

  const onRefusalSpy = vi.fn();
  const sendAsSpy = vi.fn<ExclusiveRequest['sendAs']>();
  const renderOpening = () =>
    renderHook(() =>
      useHintOpening({
        activityId: 'choice',
        requests: { sendAs: sendAsSpy },
        onRefusal: onRefusalSpy,
      }),
    );
  const hint = { id: 'choice-2', cost: 20 };

  beforeEach(() => {
    sendAsSpy.mockImplementation(async (_kind, request) => {
      try {
        await request();
        return undefined;
      } catch (error) {
        return getProblem(error);
      }
    });
    openHintSpy.mockResolvedValue({ text: 'A guest has a name.', points: 10 });
    refreshPointsSpy.mockResolvedValue();
  });

  describe('normal behavior', () => {
    it('should open at the cost shown and keep the text', async () => {
      const { result } = renderOpening();

      await act(() => result.current.open(hint));

      expect(sendAsSpy).toHaveBeenCalledExactlyOnceWith(
        RequestKind.Hint,
        expect.any(Function),
      );
      expect(openHintSpy).toHaveBeenCalledExactlyOnceWith({
        activityId: 'choice',
        hintId: 'choice-2',
        cost: 20,
      });
      expect(result.current.openedTexts).toEqual({
        'choice-2': 'A guest has a name.',
      });
      expect(result.current.failure).toBeUndefined();
    });
  });

  describe('an earlier hint is open', () => {
    it('should keep its text beside the new one', async () => {
      openHintSpy.mockResolvedValueOnce({ text: 'ดูคำนาม', points: 30 });
      const { result } = renderOpening();
      await act(() => result.current.open({ id: 'choice-1', cost: 0 }));

      await act(() => result.current.open(hint));

      expect(result.current.openedTexts).toEqual({
        'choice-1': 'ดูคำนาม',
        'choice-2': 'A guest has a name.',
      });
    });
  });

  describe('request is refused or unanswered', () => {
    it.each([
      LocalProblemCode.NoReply,
      RefusalCode.HintChanged,
      RefusalCode.SignedOut,
    ])('should keep %s for that hint and report it', async (code) => {
      openHintSpy.mockRejectedValue(new ApiError({ code }));
      const { result } = renderOpening();

      await act(() => result.current.open(hint));

      expect(result.current.failure).toEqual({
        hintId: 'choice-2',
        cost: 20,
        code,
      });
      expect(onRefusalSpy).toHaveBeenCalledExactlyOnceWith(code);
      expect(refreshPointsSpy).not.toHaveBeenCalled();
    });

    it('should forget the failure once opening works', async () => {
      openHintSpy.mockRejectedValueOnce(
        new ApiError({ code: LocalProblemCode.NoReply }),
      );
      const { result } = renderOpening();
      await act(() => result.current.open(hint));

      await act(() => result.current.open(hint));

      expect(result.current.failure).toBeUndefined();
    });
  });

  describe('points do not cover the hint', () => {
    beforeEach(() => {
      openHintSpy.mockRejectedValue(
        new ApiError({ code: RefusalCode.HintUnaffordable }),
      );
    });

    it('should ask for the points again and report the refusal', async () => {
      const { result } = renderOpening();

      await act(() => result.current.open(hint));

      expect(refreshPointsSpy).toHaveBeenCalledOnce();
      expect(result.current.failure).toEqual({
        hintId: 'choice-2',
        cost: 20,
        code: RefusalCode.HintUnaffordable,
      });
    });

    // NOTE: With the old points the refusal would have nothing to stand beside.
    it('should report why the points could not be loaded', async () => {
      refreshPointsSpy.mockRejectedValue(
        new ApiError({ code: LocalProblemCode.NoReply }),
      );
      const { result } = renderOpening();

      await act(() => result.current.open(hint));

      expect(result.current.failure).toEqual({
        hintId: 'choice-2',
        cost: 20,
        code: LocalProblemCode.NoReply,
      });
    });
  });
});
