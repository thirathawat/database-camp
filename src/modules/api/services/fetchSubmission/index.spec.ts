import { describe, expect, it } from 'vitest';
import readSample from 'modules/api/testUtils/readSample';
import stubReply from 'modules/api/testUtils/stubReply';

describe('fetchSubmission()', async () => {
  const { default: fetchSubmission } = await import('.');

  it.each(['responses/submission.json'])('should load %s', async (sample) => {
    const readRequests = stubReply({ body: readSample(sample) });

    const reply = await fetchSubmission({ activityId: 'review' });

    expect(reply).toStrictEqual(readSample(sample));
    expect(readRequests()).toStrictEqual([
      {
        method: 'GET',
        url: '/api/activities/review/submission',
        body: undefined,
      },
    ]);
  });

  it('should encode the ID in the path', async () => {
    const readRequests = stubReply({
      body: readSample('responses/submission.json'),
    });

    await fetchSubmission({ activityId: 'a/b?c' });

    expect(readRequests()[0]?.url).toBe('/api/activities/a%2Fb%3Fc/submission');
  });

  it('should not send a load that was cancelled', async () => {
    const readRequests = stubReply();

    const reply = fetchSubmission({
      activityId: 'review',
      signal: AbortSignal.abort(),
    });

    await expect(reply).rejects.toHaveProperty('name', 'AbortError');
    expect(readRequests()).toStrictEqual([]);
  });
});
