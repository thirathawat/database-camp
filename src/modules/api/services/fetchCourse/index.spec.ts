import { describe, expect, it } from 'vitest';
import readSample from 'modules/api/testUtils/readSample';
import stubReply from 'modules/api/testUtils/stubReply';

describe('fetchCourse()', async () => {
  const { default: fetchCourse } = await import('.');

  it.each([
    'responses/course.json',
    'responses/course-new.json',
    'responses/course-exam.json',
    'responses/course-finished.json',
  ])('should load %s', async (sample) => {
    const readRequests = stubReply({
      body: readSample(sample),
    });

    const reply = await fetchCourse();

    expect(reply).toStrictEqual(readSample(sample));
    expect(readRequests()).toStrictEqual([
      { method: 'GET', url: '/api/course', body: undefined },
    ]);
  });

  it('should not send a load that was cancelled', async () => {
    const readRequests = stubReply();

    const reply = fetchCourse({ signal: AbortSignal.abort() });

    await expect(reply).rejects.toHaveProperty('name', 'AbortError');
    expect(readRequests()).toStrictEqual([]);
  });
});
