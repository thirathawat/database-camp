import { describe, expect, it } from 'vitest';
import readSample from 'modules/api/testUtils/readSample';
import stubReply from 'modules/api/testUtils/stubReply';

describe('fetchLeaderboard()', async () => {
  const { default: fetchLeaderboard } = await import('.');

  it.each(['responses/leaderboard.json', 'responses/leaderboard-admin.json'])(
    'should load %s',
    async (sample) => {
      const readRequests = stubReply({
        body: readSample(sample),
      });

      const reply = await fetchLeaderboard();

      expect(reply).toStrictEqual(readSample(sample));
      expect(readRequests()).toStrictEqual([
        { method: 'GET', url: '/api/leaderboard', body: undefined },
      ]);
    },
  );

  it('should not send a load that was cancelled', async () => {
    const readRequests = stubReply();

    const reply = fetchLeaderboard({ signal: AbortSignal.abort() });

    await expect(reply).rejects.toHaveProperty('name', 'AbortError');
    expect(readRequests()).toStrictEqual([]);
  });
});
