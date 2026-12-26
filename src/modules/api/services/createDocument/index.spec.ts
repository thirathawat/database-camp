import { describe, expect, it } from 'vitest';
import { ContentCollection } from 'modules/api/constants';
import readSample from 'modules/api/testUtils/readSample';
import stubReply from 'modules/api/testUtils/stubReply';
import type { ContentDocuments } from 'modules/api/types';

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

  it('should send a lesson with each part as it is written', async () => {
    const readRequests = stubReply({
      body: readSample('responses/admin-lesson.json'),
      status: 201,
    });
    const { content } = readSample('requests/admin-lesson.json') as Pick<
      ContentDocuments[ContentCollection.Lessons],
      'content'
    >;

    await createDocument({ collection: ContentCollection.Lessons, content });

    expect(readRequests()).toStrictEqual([
      { method: 'POST', url: '/api/admin/lessons', body: { content } },
    ]);
  });

  it('should send an exam with each part as it is written', async () => {
    const exam = readSample('responses/admin-exam.json');
    const readRequests = stubReply({ body: exam, status: 201 });
    const { content } = readSample('requests/admin-exam.json') as Pick<
      ContentDocuments[ContentCollection.Exams],
      'content'
    >;

    const document = await createDocument({
      collection: ContentCollection.Exams,
      content,
    });

    expect(document).toStrictEqual(exam);
    expect(readRequests()).toStrictEqual([
      { method: 'POST', url: '/api/admin/exams', body: { content } },
    ]);
  });
});
