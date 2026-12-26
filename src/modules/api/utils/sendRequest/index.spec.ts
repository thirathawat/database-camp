import * as v from 'valibot';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  onTestFinished,
  vi,
} from 'vitest';
import {
  ContentProblemCode,
  LocalProblemCode,
  RefusalCode,
  SessionChangeKind,
} from 'modules/api/constants';
import readSample from 'modules/api/testUtils/readSample';
import stubReply from 'modules/api/testUtils/stubReply';

describe('sendRequest()', async () => {
  const { default: ApiError } = await import('modules/api/utils/ApiError');
  const { default: sendRequest } = await import('.');

  const schema = v.object({ name: v.string() });
  const everyContentProblem = Object.values(ContentProblemCode)
    .filter((code) => code !== ContentProblemCode.Unrecognized)
    .map((code) => ({ path: 'activities[0].title', code }));

  it('should resolve with the decoded reply of a request under /api', async () => {
    const readRequests = stubReply({ body: { name: 'Mint', extra: 1 } });

    const reply = await sendRequest({ method: 'GET', path: '/me', schema });

    expect(reply).toStrictEqual({ name: 'Mint' });
    expect(readRequests()).toStrictEqual([
      { method: 'GET', url: '/api/me', body: undefined },
    ]);
  });

  it('should send a body as same-origin JSON', async () => {
    const fetchSpy = vi.fn(async () => new Response('{"name":"Mint"}'));
    vi.stubGlobal('fetch', fetchSpy);

    await sendRequest({
      method: 'PATCH',
      path: '/me',
      body: { name: 'Mint' },
      schema,
    });

    expect(fetchSpy).toHaveBeenCalledExactlyOnceWith(
      '/api/me',
      expect.objectContaining({
        method: 'PATCH',
        body: '{"name":"Mint"}',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
      }),
    );
  });

  it('should resolve with nothing when a reply without content is expected', async () => {
    stubReply({ status: 204 });

    await expect(
      sendRequest({ method: 'DELETE', path: '/session' }),
    ).resolves.toBeUndefined();
  });

  it.each`
    case                            | body
    ${'a field has the wrong type'} | ${{ name: 1 }}
    ${'there is no body'}           | ${undefined}
  `('should reject with REPLY_UNREADABLE when $case', async ({ body }) => {
    stubReply({ body });

    const reply = sendRequest({ method: 'GET', path: '/me', schema });

    await expect(reply).rejects.toBeInstanceOf(ApiError);
    await expect(reply).rejects.toHaveProperty('problem', {
      code: LocalProblemCode.ReplyUnreadable,
    });
  });

  it('should reject with REPLY_UNREADABLE when a reply that should be empty has a status of its own', async () => {
    stubReply({ body: '<html>', status: 200 });

    await expect(
      sendRequest({ method: 'DELETE', path: '/session' }),
    ).rejects.toHaveProperty('problem', {
      code: LocalProblemCode.ReplyUnreadable,
    });
  });

  it.each`
    sample                                     | status | problem
    ${'responses/refusal.json'}                | ${409} | ${{ code: RefusalCode.HintUnaffordable }}
    ${'responses/refusal-unfit-question.json'} | ${422} | ${{ code: RefusalCode.AnswerUnfit, questionId: 'entity' }}
    ${'responses/refusal-incomplete.json'}     | ${422} | ${{ code: RefusalCode.ContentIncomplete, problems: everyContentProblem }}
  `(
    'should reject with the problem of the refusal in $sample',
    async ({ sample, status, problem }) => {
      stubReply({ body: readSample(sample), status });

      const reply = sendRequest({ method: 'GET', path: '/me', schema });

      await expect(reply).rejects.toBeInstanceOf(ApiError);
      await expect(reply).rejects.toHaveProperty('problem', problem);
    },
  );

  it('should mark a problem of the content that this client does not know', async () => {
    const problems = [{ path: 'title', code: 'NEWER' }];
    stubReply({
      body: { error: { code: RefusalCode.ContentIncomplete, problems } },
      status: 422,
    });

    await expect(
      sendRequest({ method: 'GET', path: '/me', schema }),
    ).rejects.toHaveProperty('problem', {
      code: RefusalCode.ContentIncomplete,
      problems: [{ path: 'title', code: ContentProblemCode.Unrecognized }],
    });
  });

  it.each`
    case                                      | body
    ${'the body is not a refusal'}            | ${'<html>Bad gateway</html>'}
    ${'a problem of the content has no path'} | ${{ error: { code: RefusalCode.ContentIncomplete, problems: [{ code: 'MISSING' }] } }}
    ${'there is no body'}                     | ${undefined}
  `('should reject with UNEXPECTED when $case', async ({ body }) => {
    stubReply({ body, status: 502 });

    await expect(
      sendRequest({ method: 'DELETE', path: '/session' }),
    ).rejects.toHaveProperty('problem', { code: RefusalCode.Unexpected });
  });

  describe('session channel', async () => {
    const { default: sessionChannel } =
      await import('modules/api/utils/sessionChannel');

    it.each`
      code                            | changes
      ${RefusalCode.SignedOut}        | ${[[{ kind: SessionChangeKind.Ended }]]}
      ${RefusalCode.CredentialsWrong} | ${[]}
    `(
      'should publish what a $code refusal says about the session',
      async ({ code, changes }) => {
        const listenerSpy = vi.fn();
        onTestFinished(sessionChannel.subscribe(listenerSpy));
        stubReply({ body: { error: { code } }, status: 401 });

        await expect(
          sendRequest({ method: 'GET', path: '/me', schema }),
        ).rejects.toHaveProperty('problem', { code });

        expect(listenerSpy.mock.calls).toEqual(changes);
      },
    );
  });

  describe('no reply', () => {
    /** A `fetch` that replies only by failing once it is aborted. */
    const stubSilentServer = () => {
      const fetchSpy = vi.fn(
        (_url: string, init?: RequestInit) =>
          new Promise<Response>((_resolve, reject) => {
            init?.signal?.addEventListener('abort', () =>
              reject(new DOMException('aborted', 'AbortError')),
            );
          }),
      );
      vi.stubGlobal('fetch', fetchSpy);
      return fetchSpy;
    };

    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('should reject with NO_REPLY when fetch fails', async () => {
      vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('down')));

      const reply = sendRequest({ method: 'DELETE', path: '/session' });

      await expect(reply).rejects.toBeInstanceOf(ApiError);
      await expect(reply).rejects.toHaveProperty('problem', {
        code: LocalProblemCode.NoReply,
      });
    });

    it('should reject with NO_REPLY when the connection drops during the body', async () => {
      const response = new Response('{}');
      vi.spyOn(response, 'text').mockRejectedValue(new TypeError('down'));
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response));

      await expect(
        sendRequest({ method: 'GET', path: '/me', schema }),
      ).rejects.toHaveProperty('problem', { code: LocalProblemCode.NoReply });
    });

    it('should reject with NO_REPLY only after 15 seconds of silence', async () => {
      stubSilentServer();
      const settledSpy = vi.fn();
      const reply = sendRequest({ method: 'GET', path: '/me', schema });
      reply.catch(settledSpy);

      await vi.advanceTimersByTimeAsync(14_999);
      expect(settledSpy).not.toHaveBeenCalled();
      await vi.advanceTimersByTimeAsync(1);

      expect(settledSpy.mock.calls[0]?.[0]).toHaveProperty('problem', {
        code: LocalProblemCode.NoReply,
      });
    });

    it('should reject with NO_REPLY when the body stalls for 15 seconds', async () => {
      vi.stubGlobal(
        'fetch',
        vi.fn(async (_url: string, init: RequestInit) => {
          const response = new Response('{}');
          vi.spyOn(response, 'text').mockImplementation(
            () =>
              new Promise((_resolve, reject) => {
                init.signal?.addEventListener('abort', () =>
                  reject(new DOMException('aborted', 'AbortError')),
                );
              }),
          );
          return response;
        }),
      );
      const settledSpy = vi.fn();
      sendRequest({ method: 'GET', path: '/me', schema }).catch(settledSpy);

      await vi.advanceTimersByTimeAsync(15_000);

      expect(settledSpy.mock.calls[0]?.[0]).toHaveProperty('problem', {
        code: LocalProblemCode.NoReply,
      });
    });

    it('should reject as aborted when the caller cancels while waiting', async () => {
      stubSilentServer();
      const controller = new AbortController();
      const reply = sendRequest({
        method: 'GET',
        path: '/me',
        signal: controller.signal,
        schema,
      });

      controller.abort();

      await expect(reply).rejects.toHaveProperty('name', 'AbortError');
      await expect(reply).rejects.not.toBeInstanceOf(ApiError);
      expect(vi.getTimerCount()).toBe(0);
    });

    it('should send nothing when the caller cancelled before', async () => {
      const fetchSpy = stubSilentServer();

      const reply = sendRequest({
        method: 'GET',
        path: '/me',
        signal: AbortSignal.abort(),
        schema,
      });

      await expect(reply).rejects.toHaveProperty('name', 'AbortError');
      expect(fetchSpy).not.toHaveBeenCalled();
    });

    it('should leave no timer behind after a reply', async () => {
      stubReply({ body: { name: 'Mint' } });

      await sendRequest({ method: 'GET', path: '/me', schema });

      expect(vi.getTimerCount()).toBe(0);
    });
  });
});
