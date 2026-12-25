import { describe, expect, it } from 'vitest';
import readSample from 'modules/api/testUtils/readSample';
import stubReply from 'modules/api/testUtils/stubReply';

describe('fetchAttempt()', async () => {
  const { default: fetchAttempt } = await import('.');

  it.each(['responses/attempt.json', 'responses/attempt-placement.json'])(
    'should load %s',
    async (sample) => {
      const readRequests = stubReply({
        body: readSample(sample),
      });

      const reply = await fetchAttempt({ attemptId: 'attempt-1' });

      expect(reply).toStrictEqual(readSample(sample));
      expect(readRequests()).toStrictEqual([
        { method: 'GET', url: '/api/attempts/attempt-1', body: undefined },
      ]);
    },
  );

  it('should encode the ID in the path', async () => {
    const readRequests = stubReply({
      body: readSample('responses/attempt.json'),
    });

    await fetchAttempt({ attemptId: 'a/b?c' });

    expect(readRequests()[0]?.url).toBe('/api/attempts/a%2Fb%3Fc');
  });

  it('should not send a load that was cancelled', async () => {
    const readRequests = stubReply();

    const reply = fetchAttempt({
      attemptId: 'attempt-1',
      signal: AbortSignal.abort(),
    });

    await expect(reply).rejects.toHaveProperty('name', 'AbortError');
    expect(readRequests()).toStrictEqual([]);
  });
});
