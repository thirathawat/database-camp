import { describe, expect, it } from 'vitest';
import readSample from 'modules/api/testUtils/readSample';
import stubReply from 'modules/api/testUtils/stubReply';

describe('fetchAccount()', async () => {
  const { default: fetchAccount } = await import('.');

  it.each(['responses/account.json'])('should load %s', async (sample) => {
    const readRequests = stubReply({ body: readSample(sample) });

    const reply = await fetchAccount();

    expect(reply).toStrictEqual(readSample(sample));
    expect(readRequests()).toStrictEqual([
      { method: 'GET', url: '/api/me', body: undefined },
    ]);
  });

  it('should not send a load that was cancelled', async () => {
    const readRequests = stubReply();

    const reply = fetchAccount({ signal: AbortSignal.abort() });

    await expect(reply).rejects.toHaveProperty('name', 'AbortError');
    expect(readRequests()).toStrictEqual([]);
  });
});
