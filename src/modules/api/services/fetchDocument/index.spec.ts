import { describe, expect, it } from 'vitest';
import { ContentCollection } from 'modules/api/constants';
import readSample from 'modules/api/testUtils/readSample';
import stubReply from 'modules/api/testUtils/stubReply';

describe('fetchDocument()', async () => {
  const { default: fetchDocument } = await import('.');

  it('should load one document of a collection', async () => {
    const readRequests = stubReply({
      body: readSample('responses/admin-topic.json'),
    });

    const document = await fetchDocument({
      collection: ContentCollection.Topics,
      documentId: 'design',
    });

    expect(document).toStrictEqual(readSample('responses/admin-topic.json'));
    expect(readRequests()).toStrictEqual([
      { method: 'GET', url: '/api/admin/topics/design', body: undefined },
    ]);
  });

  it('should encode the ID in the path', async () => {
    const readRequests = stubReply({
      body: readSample('responses/admin-topic.json'),
    });

    await fetchDocument({
      collection: ContentCollection.Topics,
      documentId: 'a/b?c',
    });

    expect(readRequests()[0]?.url).toBe('/api/admin/topics/a%2Fb%3Fc');
  });

  it('should not send a load that was cancelled', async () => {
    const readRequests = stubReply();

    const reply = fetchDocument({
      collection: ContentCollection.Topics,
      documentId: 'design',
      signal: AbortSignal.abort(),
    });

    await expect(reply).rejects.toHaveProperty('name', 'AbortError');
    expect(readRequests()).toStrictEqual([]);
  });
});
