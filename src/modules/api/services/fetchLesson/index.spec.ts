import { describe, expect, it } from 'vitest';
import readSample from 'modules/api/testUtils/readSample';
import stubReply from 'modules/api/testUtils/stubReply';

describe('fetchLesson()', async () => {
  const { default: fetchLesson } = await import('.');

  it.each(['responses/lesson.json'])('should load %s', async (sample) => {
    const readRequests = stubReply({ body: readSample(sample) });

    const reply = await fetchLesson({ lessonId: 'hotel' });

    expect(reply).toStrictEqual(readSample(sample));
    expect(readRequests()).toStrictEqual([
      { method: 'GET', url: '/api/lessons/hotel', body: undefined },
    ]);
  });

  it('should encode the ID in the path', async () => {
    const readRequests = stubReply({
      body: readSample('responses/lesson.json'),
    });

    await fetchLesson({ lessonId: 'a/b?c' });

    expect(readRequests()[0]?.url).toBe('/api/lessons/a%2Fb%3Fc');
  });

  it('should not send a load that was cancelled', async () => {
    const readRequests = stubReply();

    const reply = fetchLesson({
      lessonId: 'hotel',
      signal: AbortSignal.abort(),
    });

    await expect(reply).rejects.toHaveProperty('name', 'AbortError');
    expect(readRequests()).toStrictEqual([]);
  });
});
