import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  ExerciseKind,
  RefusalCode,
  SessionStatus,
} from 'modules/api/constants';
import readSample from 'modules/api/testUtils/readSample';
import stubReply from 'modules/api/testUtils/stubReply';
import type { SubmitAnswerParams } from 'modules/api/services/submitAnswer/types';
import type { StubReplyParams } from 'modules/api/testUtils/stubReply/types';

describe('useSessionState()', async () => {
  const { default: useSessionState } = await import('.');
  const { default: fetchCourse } =
    await import('modules/api/services/fetchCourse');
  const { default: openHint } = await import('modules/api/services/openHint');
  const { default: refreshPoints } =
    await import('modules/api/services/refreshPoints');
  const { default: renameAccount } =
    await import('modules/api/services/renameAccount');
  const { default: signIn } = await import('modules/api/services/signIn');
  const { default: signOut } = await import('modules/api/services/signOut');
  const { default: submitAnswer } =
    await import('modules/api/services/submitAnswer');

  const account = readSample('responses/account.json') as object;
  const credentials = { email: 'mint@example.com', password: 'correct horse' };
  const signedOutReply = {
    body: { error: { code: RefusalCode.SignedOut } },
    status: 401,
  };

  const renderSignedIn = async () => {
    stubReply({ body: account });
    const view = renderHook(() => useSessionState());
    await waitFor(() =>
      expect(view.result.current.status).toBe(SessionStatus.SignedIn),
    );
    return view;
  };

  describe('account is there', () => {
    it('should be loading, then signed in with the account', async () => {
      const readRequests = stubReply({ body: account });

      const { result } = renderHook(() => useSessionState());

      expect(result.current).toStrictEqual({ status: SessionStatus.Loading });
      await waitFor(() =>
        expect(result.current).toStrictEqual({
          status: SessionStatus.SignedIn,
          account,
        }),
      );
      expect(readRequests()).toStrictEqual([
        { method: 'GET', url: '/api/me', body: undefined },
      ]);
    });
  });

  describe('there is no session', () => {
    it('should be signed out without purpose', async () => {
      stubReply(signedOutReply);

      const { result } = renderHook(() => useSessionState());

      await waitFor(() =>
        expect(result.current).toStrictEqual({
          status: SessionStatus.SignedOut,
          wasDeliberate: false,
        }),
      );
    });

    it('should be signed in after signing in', async () => {
      stubReply(signedOutReply);
      const { result } = renderHook(() => useSessionState());
      await waitFor(() =>
        expect(result.current.status).toBe(SessionStatus.SignedOut),
      );
      stubReply({ body: account });

      await act(() => signIn(credentials));

      expect(result.current).toStrictEqual({
        status: SessionStatus.SignedIn,
        account,
      });
    });
  });

  describe('account cannot be loaded', () => {
    it('should load it again when retried', async () => {
      vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('down')));
      const { result } = renderHook(() => useSessionState());
      await waitFor(() =>
        expect(result.current.status).toBe(SessionStatus.Failed),
      );
      const failed = result.current;
      stubReply({ body: account });

      expect(failed).toMatchObject({ isRetrying: false });

      act(() => {
        if (failed.status === SessionStatus.Failed) {
          failed.retry();
        }
      });

      expect(result.current).toMatchObject({
        status: SessionStatus.Failed,
        isRetrying: true,
      });
      await waitFor(() =>
        expect(result.current.status).toBe(SessionStatus.SignedIn),
      );
    });

    it('should be done retrying when it fails again', async () => {
      vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('down')));
      const { result } = renderHook(() => useSessionState());
      await waitFor(() =>
        expect(result.current.status).toBe(SessionStatus.Failed),
      );
      const failed = result.current;

      act(() => {
        if (failed.status === SessionStatus.Failed) {
          failed.retry();
        }
      });

      await waitFor(() =>
        expect(result.current).toMatchObject({
          status: SessionStatus.Failed,
          isRetrying: false,
        }),
      );
    });
  });

  describe('account is still loading', () => {
    it('should keep a newer sign in and cancel the load', async () => {
      const loadSignals: AbortSignal[] = [];
      vi.stubGlobal(
        'fetch',
        vi.fn((url: string, init: RequestInit) => {
          if (url !== '/api/me') {
            return Promise.resolve(new Response(JSON.stringify(account)));
          }
          const signal = init.signal as AbortSignal;
          loadSignals.push(signal);
          return new Promise((_resolve, reject) => {
            signal.addEventListener('abort', () =>
              reject(new Error('aborted')),
            );
          });
        }),
      );
      const { result } = renderHook(() => useSessionState());

      await act(() => signIn(credentials));

      expect(loadSignals.map((signal) => signal.aborted)).toStrictEqual([true]);
      expect(result.current.status).toBe(SessionStatus.SignedIn);
    });
  });

  describe('account is signed in', () => {
    it('should be signed out on purpose after signing out', async () => {
      const { result } = await renderSignedIn();
      stubReply({ status: 204 });

      await act(() => signOut());

      expect(result.current).toStrictEqual({
        status: SessionStatus.SignedOut,
        wasDeliberate: true,
      });
    });

    it('should be signed out when any request is refused with SIGNED_OUT', async () => {
      const { result } = await renderSignedIn();
      stubReply(signedOutReply);

      await act(() => fetchCourse().catch(() => undefined));

      expect(result.current).toStrictEqual({
        status: SessionStatus.SignedOut,
        wasDeliberate: false,
      });
    });

    it('should follow the points an answer returns', async () => {
      const { result } = await renderSignedIn();
      stubReply({ body: readSample('responses/answer-right.json') });

      await act(() =>
        submitAnswer({
          activityId: 'choice',
          answer: { kind: ExerciseKind.MultipleChoice, optionIds: ['a'] },
        }),
      );

      expect(result.current).toStrictEqual({
        status: SessionStatus.SignedIn,
        account: { ...account, points: 40 },
      });
    });
  });

  describe('reply arrives after a later sign in', () => {
    const other = { ...account, id: 'learner-3', name: 'Ton', points: 5 };
    const answer: SubmitAnswerParams = {
      activityId: 'choice',
      answer: { kind: ExerciseKind.MultipleChoice, optionIds: ['a'] },
    };

    /** A server that replies to a request only when the test says so. */
    const stubHeldReplies = () => {
      const resolvers: ((response: Response) => void)[] = [];
      vi.stubGlobal(
        'fetch',
        vi.fn(
          () =>
            new Promise<Response>((resolve) => {
              resolvers.push(resolve);
            }),
        ),
      );
      return (index: number, { body, status = 200 }: StubReplyParams) =>
        resolvers[index]?.(
          new Response(body === undefined ? null : JSON.stringify(body), {
            status,
          }),
        );
    };

    it.each<[string, () => Promise<unknown>, StubReplyParams, string]>([
      [
        'an ended session',
        () => submitAnswer(answer),
        signedOutReply,
        'rejected',
      ],
      [
        'the points of an answer',
        () => submitAnswer(answer),
        { body: readSample('responses/answer-right.json') },
        'resolved',
      ],
      [
        'the points after a hint',
        () => openHint({ activityId: 'choice', hintId: 'choice-2', cost: 20 }),
        { body: readSample('responses/hint.json') },
        'resolved',
      ],
      [
        'the points loaded again',
        () => refreshPoints(),
        { body: account },
        'resolved',
      ],
      [
        'a new name',
        () => renameAccount('Mint'),
        { body: account },
        'resolved',
      ],
      ['a sign out', () => signOut(), { status: 204 }, 'resolved'],
    ])(
      'should ignore %s and still settle the request',
      async (_case, send, lateReply, outcome) => {
        const { result } = await renderSignedIn();
        const reply = stubHeldReplies();
        const earlier = send().then(
          () => 'resolved',
          () => 'rejected',
        );
        const signingIn = signIn(credentials);
        await act(async () => {
          reply(1, { body: other });
          await signingIn;
        });

        await act(async () => {
          reply(0, lateReply);
          expect(await earlier).toBe(outcome);
        });

        expect(result.current).toStrictEqual({
          status: SessionStatus.SignedIn,
          account: other,
        });
      },
    );

    it('should ignore the account that was loading before', async () => {
      const reply = stubHeldReplies();
      const { result } = renderHook(() => useSessionState());
      const signingIn = signIn(credentials);
      await act(async () => {
        reply(1, { body: other });
        await signingIn;
      });

      await act(async () => reply(0, { body: account }));

      expect(result.current).toStrictEqual({
        status: SessionStatus.SignedIn,
        account: other,
      });
    });

    it('should follow a request sent just after signing in', async () => {
      const { result } = await renderSignedIn();
      stubReply({ body: other });

      await act(async () => {
        await signIn(credentials);
        stubReply(signedOutReply);
        await submitAnswer(answer).catch(() => undefined);
      });

      expect(result.current.status).toBe(SessionStatus.SignedOut);
    });
  });

  describe('hook is unmounted', () => {
    it('should cancel the load', () => {
      const fetchSpy = vi.fn<
        (url: string, init: RequestInit) => Promise<Response>
      >(() => new Promise(() => {}));
      vi.stubGlobal('fetch', fetchSpy);
      const { unmount } = renderHook(() => useSessionState());

      unmount();

      expect(fetchSpy.mock.calls[0]?.[1].signal?.aborted).toBe(true);
    });
  });
});
