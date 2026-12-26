import { describe, expect, it } from 'vitest';
import { ContentCollection } from 'modules/api/constants';
import stubReply from 'modules/api/testUtils/stubReply';

describe('deleteDocument()', async () => {
  const { default: deleteDocument } = await import('.');

  it('should delete the revision that was read', async () => {
    const readRequests = stubReply({ status: 204 });

    await deleteDocument({
      collection: ContentCollection.Topics,
      documentId: 'design',
      revision: 3,
    });

    expect(readRequests()).toStrictEqual([
      {
        method: 'DELETE',
        url: '/api/admin/topics/design?revision=3',
        body: undefined,
      },
    ]);
  });

  it('should encode the ID in the path', async () => {
    const readRequests = stubReply({ status: 204 });

    await deleteDocument({
      collection: ContentCollection.Topics,
      documentId: 'a/b?c',
      revision: 1,
    });

    expect(readRequests()[0]?.url).toBe(
      '/api/admin/topics/a%2Fb%3Fc?revision=1',
    );
  });
});
