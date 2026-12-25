import { describe, expect, it } from 'vitest';
import readSample from 'modules/api/testUtils/readSample';
import stubReply from 'modules/api/testUtils/stubReply';

describe('fetchExam()', async () => {
  const { default: fetchExam } = await import('.');

  it.each(['responses/exam.json'])('should load %s', async (sample) => {
    const readRequests = stubReply({ body: readSample(sample) });

    const reply = await fetchExam({ examId: 'design-exam' });

    expect(reply).toStrictEqual(readSample(sample));
    expect(readRequests()).toStrictEqual([
      { method: 'GET', url: '/api/exams/design-exam', body: undefined },
    ]);
  });

  it('should encode the ID in the path', async () => {
    const readRequests = stubReply({
      body: readSample('responses/exam.json'),
    });

    await fetchExam({ examId: 'a/b?c' });

    expect(readRequests()[0]?.url).toBe('/api/exams/a%2Fb%3Fc');
  });

  it('should not send a load that was cancelled', async () => {
    const readRequests = stubReply();

    const reply = fetchExam({
      examId: 'design-exam',
      signal: AbortSignal.abort(),
    });

    await expect(reply).rejects.toHaveProperty('name', 'AbortError');
    expect(readRequests()).toStrictEqual([]);
  });
});
