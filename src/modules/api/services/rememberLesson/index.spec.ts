import { describe, expect, it } from 'vitest';
import readSample from 'modules/api/testUtils/readSample';
import stubReply from 'modules/api/testUtils/stubReply';

describe('rememberLesson()', async () => {
  const { default: rememberLesson } = await import('.');

  it('should send the lesson that was opened', async () => {
    const readRequests = stubReply({ status: 204 });

    await rememberLesson('hotel');

    expect(readRequests()).toStrictEqual([
      {
        method: 'PUT',
        url: '/api/me/lesson',
        body: readSample('requests/remember-lesson.json'),
      },
    ]);
  });
});
