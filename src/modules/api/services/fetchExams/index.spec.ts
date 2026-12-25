import { describe, expect, it } from 'vitest';
import readSample from 'modules/api/testUtils/readSample';
import stubReply from 'modules/api/testUtils/stubReply';

describe('fetchExams()', async () => {
  const { default: fetchExams } = await import('.');

  it.each(['responses/exams.json'])('should load %s', async (sample) => {
    const readRequests = stubReply({ body: readSample(sample) });

    const reply = await fetchExams();

    expect(reply).toStrictEqual(readSample(sample));
    expect(readRequests()).toStrictEqual([
      { method: 'GET', url: '/api/exams', body: undefined },
    ]);
  });

  it('should not send a load that was cancelled', async () => {
    const readRequests = stubReply();

    const reply = fetchExams({ signal: AbortSignal.abort() });

    await expect(reply).rejects.toHaveProperty('name', 'AbortError');
    expect(readRequests()).toStrictEqual([]);
  });
});
