import { describe, expect, it } from 'vitest';
import readSample from 'modules/api/testUtils/readSample';
import stubReply from 'modules/api/testUtils/stubReply';

describe('fetchProfile()', async () => {
  const { default: fetchProfile } = await import('.');

  it.each(['responses/profile.json', 'responses/profile-admin.json'])(
    'should load %s',
    async (sample) => {
      const readRequests = stubReply({
        body: readSample(sample),
      });

      const reply = await fetchProfile({ learnerId: 'learner-1' });

      expect(reply).toStrictEqual(readSample(sample));
      expect(readRequests()).toStrictEqual([
        { method: 'GET', url: '/api/learners/learner-1', body: undefined },
      ]);
    },
  );

  it('should encode the ID in the path', async () => {
    const readRequests = stubReply({
      body: readSample('responses/profile.json'),
    });

    await fetchProfile({ learnerId: 'a/b?c' });

    expect(readRequests()[0]?.url).toBe('/api/learners/a%2Fb%3Fc');
  });

  it('should not send a load that was cancelled', async () => {
    const readRequests = stubReply();

    const reply = fetchProfile({
      learnerId: 'learner-1',
      signal: AbortSignal.abort(),
    });

    await expect(reply).rejects.toHaveProperty('name', 'AbortError');
    expect(readRequests()).toStrictEqual([]);
  });
});
