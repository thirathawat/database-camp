import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { LocalProblemCode, RefusalCode } from 'modules/api/constants';
import ApiError from 'modules/api/utils/ApiError';
import type { Problem } from 'modules/api/types';

describe('useRequest()', async () => {
  const { default: useRequest } = await import('.');

  const noReply = new ApiError({ code: LocalProblemCode.NoReply });

  /** A request that replies only when the test says so. */
  const stubRequest = () => {
    let resolve: (value?: unknown) => void = () => {};
    let reject: (error: unknown) => void = () => {};
    const reply = new Promise((onResolve, onReject) => {
      resolve = onResolve;
      reject = onReject;
    });
    const requestSpy = vi.fn(() => reply);
    return { requestSpy, resolve, reject };
  };

  describe('normal behavior', () => {
    it('should be sending until the reply, then have no problem', async () => {
      const { requestSpy, resolve } = stubRequest();
      const { result } = renderHook(() => useRequest());
      expect(result.current.isSending).toBe(false);
      let sent: Promise<Problem | undefined> | undefined;

      act(() => {
        sent = result.current.send(requestSpy);
      });
      expect(result.current.isSending).toBe(true);
      await act(async () => resolve());

      await expect(sent).resolves.toBeUndefined();
      expect(result.current.isSending).toBe(false);
      expect(result.current.problem).toBeUndefined();
    });
  });

  describe('request is on its way', () => {
    it('should not send another and give it the same outcome', async () => {
      const { requestSpy, reject } = stubRequest();
      const secondSpy = vi.fn(async () => undefined);
      const { result } = renderHook(() => useRequest());
      const outcomes: Promise<Problem | undefined>[] = [];

      act(() => {
        outcomes.push(result.current.send(requestSpy));
        outcomes.push(result.current.send(secondSpy));
      });
      await act(async () => reject(noReply));

      await expect(Promise.all(outcomes)).resolves.toEqual([
        { code: LocalProblemCode.NoReply },
        { code: LocalProblemCode.NoReply },
      ]);
      expect(requestSpy).toHaveBeenCalledOnce();
      expect(secondSpy).not.toHaveBeenCalled();
    });
  });

  describe('request fails', () => {
    it.each([
      ['the problem of the request', noReply, LocalProblemCode.NoReply],
      ['UNEXPECTED otherwise', new Error('bug'), RefusalCode.Unexpected],
    ])('should keep %s', async (_case, error, code) => {
      const { result } = renderHook(() => useRequest());

      await act(async () => {
        await result.current.send(() => Promise.reject(error));
      });

      expect(result.current.problem).toEqual({ code });
      expect(result.current.isSending).toBe(false);
    });

    it('should forget the problem once another is sent', async () => {
      const { result } = renderHook(() => useRequest());
      await act(async () => {
        await result.current.send(() => Promise.reject(noReply));
      });
      const { requestSpy } = stubRequest();

      act(() => {
        void result.current.send(requestSpy);
      });

      expect(result.current.problem).toBeUndefined();
      expect(requestSpy).toHaveBeenCalledOnce();
    });
  });
});
