import { describe, expect, it } from 'vitest';
import { ContentCollection } from 'modules/api/constants';
import readSample from 'modules/api/testUtils/readSample';
import stubReply from 'modules/api/testUtils/stubReply';

describe('publishDocument()', async () => {
  const { default: publishDocument } = await import('.');

  it('should publish the revision that was read', async () => {
    const readRequests = stubReply({
      body: readSample('responses/admin-lesson.json'),
    });

    const document = await publishDocument({
      collection: ContentCollection.Lessons,
      documentId: 'hotel',
      revision: 3,
    });

    expect(document.id).toBe('hotel');
    expect(readRequests()).toStrictEqual([
      {
        method: 'PUT',
        url: '/api/admin/lessons/hotel/publication',
        body: readSample('requests/admin-publication.json'),
      },
    ]);
  });

  it('should encode the ID in the path', async () => {
    const readRequests = stubReply({
      body: readSample('responses/admin-lesson.json'),
    });

    await publishDocument({
      collection: ContentCollection.Lessons,
      documentId: 'a/b?c',
      revision: 1,
    });

    expect(readRequests()[0]?.url).toBe(
      '/api/admin/lessons/a%2Fb%3Fc/publication',
    );
  });
});
