import { describe, expect, it } from 'vitest';
import { ContentCollection } from 'modules/api/constants';
import readSample from 'modules/api/testUtils/readSample';
import stubReply from 'modules/api/testUtils/stubReply';

describe('withdrawDocument()', async () => {
  const { default: withdrawDocument } = await import('.');

  it('should withdraw the revision that was read', async () => {
    const readRequests = stubReply({
      body: readSample('responses/admin-lesson.json'),
    });

    const document = await withdrawDocument({
      collection: ContentCollection.Lessons,
      documentId: 'hotel',
      revision: 3,
    });

    expect(document.id).toBe('hotel');
    expect(readRequests()).toStrictEqual([
      {
        method: 'DELETE',
        url: '/api/admin/lessons/hotel/publication?revision=3',
        body: undefined,
      },
    ]);
  });

  it('should encode the ID in the path', async () => {
    const readRequests = stubReply({
      body: readSample('responses/admin-lesson.json'),
    });

    await withdrawDocument({
      collection: ContentCollection.Lessons,
      documentId: 'a/b?c',
      revision: 1,
    });

    expect(readRequests()[0]?.url).toBe(
      '/api/admin/lessons/a%2Fb%3Fc/publication?revision=1',
    );
  });
});
