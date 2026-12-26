import { describe, expect, it } from 'vitest';
import { ContentCollection } from 'modules/api/constants';
import readSample from 'modules/api/testUtils/readSample';
import stubReply from 'modules/api/testUtils/stubReply';

describe('saveDocument()', async () => {
  const { default: fetchDocument } =
    await import('modules/api/services/fetchDocument');
  const { default: saveDocument } = await import('.');

  it('should replace the content of the revision that was read', async () => {
    const readRequests = stubReply({
      body: readSample('responses/admin-topic.json'),
    });
    const content = { title: 'Design', summary: '', position: 2, icon: 'key' };

    const document = await saveDocument({
      collection: ContentCollection.Topics,
      documentId: 'design',
      revision: 3,
      content,
    });

    expect(document).toStrictEqual(readSample('responses/admin-topic.json'));
    expect(readRequests()).toStrictEqual([
      {
        method: 'PUT',
        url: '/api/admin/topics/design',
        body: { revision: 3, content },
      },
    ]);
  });

  it('should send back every part of a lesson as it was read', async () => {
    const readRequests = stubReply({
      body: readSample('responses/admin-lesson.json'),
    });
    const { content } = await fetchDocument({
      collection: ContentCollection.Lessons,
      documentId: 'hotel',
    });

    await saveDocument({
      collection: ContentCollection.Lessons,
      documentId: 'hotel',
      revision: 3,
      content,
    });

    expect(readRequests()[1]?.body).toStrictEqual(
      readSample('requests/admin-lesson-change.json'),
    );
  });

  it('should encode the ID in the path', async () => {
    const readRequests = stubReply({
      body: readSample('responses/admin-topic.json'),
    });

    await saveDocument({
      collection: ContentCollection.Topics,
      documentId: 'a/b?c',
      revision: 1,
      content: { title: 'Design', summary: '', position: 1 },
    });

    expect(readRequests()[0]?.url).toBe('/api/admin/topics/a%2Fb%3Fc');
  });
});
