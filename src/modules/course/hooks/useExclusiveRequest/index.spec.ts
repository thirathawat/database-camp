import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  LocalProblemCode,
  Role,
  SessionChangeKind,
} from 'modules/api/constants';
import openHint from 'modules/api/services/openHint';
import type { Problem, SessionChange } from 'modules/api/types';
import ApiError from 'modules/api/utils/ApiError';
import { REPLY_TIMEOUT_MS } from 'modules/api/utils/sendRequest/constants';
import sessionChannel from 'modules/api/utils/sessionChannel';
import { RequestKind } from 'modules/course/constants';

describe('useExclusiveRequest()', async () => {
  const { default: useExclusiveRequest } = await import('.');

  /** A request that replies only when the test says so. */
  const stubRequest = () => {
    let resolve: () => void = () => {};
    let reject: (error: unknown) => void = () => {};
    const reply = new Promise<void>((onResolve, onReject) => {
      resolve = onResolve;
      reject = onReject;
    });
    return { requestSpy: vi.fn(() => reply), resolve, reject };
  };

  const noReply = new ApiError({ code: LocalProblemCode.NoReply });
  const render = () => renderHook(() => useExclusiveRequest());
  const signOut = () =>
    sessionChannel.publish({ kind: SessionChangeKind.SignedOut });

  // NOTE: What is under way outlives a page, and so it would outlive a test.
  beforeEach(signOut);
  afterEach(() => {
    vi.useRealTimers();
  });

  describe('normal behavior', () => {
    it('should name what is under way until its reply', async () => {
      const { requestSpy, resolve } = stubRequest();
      const { result } = renderHook(() => useExclusiveRequest());
      expect(result.current.pendingKind).toBeUndefined();

      act(() => {
        void result.current.sendAs(RequestKind.Answer, requestSpy);
      });
      expect(result.current.pendingKind).toBe(RequestKind.Answer);
      await act(async () => resolve());

      expect(result.current.pendingKind).toBeUndefined();
      expect(requestSpy).toHaveBeenCalledOnce();
    });
  });

  describe('a request is under way', () => {
    it('should not send another, nor hand it the problem of the first', async () => {
      const { requestSpy, reject } = stubRequest();
      const secondSpy = vi.fn(async () => {});
      const { result } = renderHook(() => useExclusiveRequest());
      const outcomes: Promise<Problem | undefined>[] = [];

      act(() => {
        outcomes.push(result.current.sendAs(RequestKind.Hint, requestSpy));
        outcomes.push(result.current.sendAs(RequestKind.Answer, secondSpy));
      });
      expect(result.current.pendingKind).toBe(RequestKind.Hint);
      await act(async () => reject(noReply));

      await expect(Promise.all(outcomes)).resolves.toEqual([
        { code: LocalProblemCode.NoReply },
        undefined,
      ]);
      expect(secondSpy).not.toHaveBeenCalled();
    });
  });

  describe('the page is left and opened again', () => {
    it('should still wait, and be free once the reply comes', async () => {
      const { requestSpy, reject } = stubRequest();
      const secondSpy = vi.fn(async () => {});
      const first = render();
      act(() => {
        void first.result.current.sendAs(RequestKind.Answer, requestSpy);
      });
      first.unmount();

      const { result } = render();
      await act(() => result.current.sendAs(RequestKind.Hint, secondSpy));
      expect(result.current.pendingKind).toBe(RequestKind.Answer);
      expect(secondSpy).not.toHaveBeenCalled();
      await act(async () => reject(noReply));

      expect(result.current.pendingKind).toBeUndefined();
    });
  });

  describe('someone signs in or out while a request is under way', () => {
    it.each<SessionChange>([
      { kind: SessionChangeKind.SignedOut },
      { kind: SessionChangeKind.Ended },
      {
        kind: SessionChangeKind.SignedIn,
        account: {
          id: 'learner-2',
          name: 'Ton',
          email: 'ton@example.com',
          role: Role.Learner,
          points: 0,
        },
      },
    ])('should not keep the next learner waiting: $kind', (change) => {
      const { requestSpy } = stubRequest();
      const { result } = render();
      act(() => {
        void result.current.sendAs(RequestKind.Answer, requestSpy);
      });

      act(() => sessionChannel.publish(change));

      expect(result.current.pendingKind).toBeUndefined();
    });

    it('should not keep the next learner waiting with no page open', () => {
      const { requestSpy } = stubRequest();
      const first = render();
      act(() => {
        void first.result.current.sendAs(RequestKind.Answer, requestSpy);
      });
      first.unmount();

      act(signOut);

      expect(render().result.current.pendingKind).toBeUndefined();
    });

    it('should not be freed by the reply to the earlier request', async () => {
      const earlier = stubRequest();
      const later = stubRequest();
      const { result } = render();
      act(() => {
        void result.current.sendAs(RequestKind.Answer, earlier.requestSpy);
      });
      act(signOut);
      act(() => {
        void result.current.sendAs(RequestKind.Hint, later.requestSpy);
      });

      await act(async () => earlier.resolve());

      expect(result.current.pendingKind).toBe(RequestKind.Hint);
    });
  });

  describe('the points change while a request is under way', () => {
    it('should keep waiting', () => {
      const { requestSpy } = stubRequest();
      const { result } = render();
      act(() => {
        void result.current.sendAs(RequestKind.Hint, requestSpy);
      });

      act(() =>
        sessionChannel.publish({
          kind: SessionChangeKind.AccountChanged,
          changes: { points: 5 },
        }),
      );

      expect(result.current.pendingKind).toBe(RequestKind.Hint);
    });
  });

  describe('the server never replies', () => {
    it('should be free once the request gives up', async () => {
      vi.useFakeTimers();
      vi.stubGlobal(
        'fetch',
        (_url: string, { signal }: RequestInit) =>
          new Promise((_resolve, reject) => {
            signal?.addEventListener('abort', () => reject(new Error('gone')));
          }),
      );
      const { result } = render();
      act(() => {
        void result.current.sendAs(RequestKind.Hint, () =>
          openHint({ activityId: 'choice', hintId: 'second', cost: 20 }),
        );
      });

      await act(() => vi.advanceTimersByTimeAsync(REPLY_TIMEOUT_MS));

      expect(result.current.pendingKind).toBeUndefined();
    });
  });
});
