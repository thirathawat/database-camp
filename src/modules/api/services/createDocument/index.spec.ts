import { describe, expect, it } from 'vitest';
import { ContentCollection } from 'modules/api/constants';
import readSample from 'modules/api/testUtils/readSample';
import stubReply from 'modules/api/testUtils/stubReply';

describe('createDocument()', async () => {
  const { default: createDocument } = await import('.');

  it('should send the content and resolve with the new document', async () => {
    const readRequests = stubReply({
      body: readSample('responses/admin-topic.json'),
      status: 201,
    });

    const document = await createDocument({
      collection: ContentCollection.Topics,
      content: {
        title: 'Design',
        summary: 'From needs to tables',
        position: 1,
      },
    });

    expect(document).toStrictEqual(readSample('responses/admin-topic.json'));
    expect(readRequests()).toStrictEqual([
      {
        method: 'POST',
        url: '/api/admin/topics',
        body: readSample('requests/admin-topic.json'),
      },
    ]);
  });
});
