import { describe, expect, it } from 'vitest';
import { ContentCollection, ExerciseKind } from 'modules/api/constants';
import readSample from 'modules/api/testUtils/readSample';
import stubReply from 'modules/api/testUtils/stubReply';
import type { ContentDocuments } from 'modules/api/types';

describe('fetchDocuments()', async () => {
  const { default: fetchDocuments } = await import('.');

  it('should load every document of a collection', async () => {
    const readRequests = stubReply({
      body: readSample('responses/admin-topics.json'),
    });

    const documents = await fetchDocuments({
      collection: ContentCollection.Topics,
    });

    expect({ documents }).toStrictEqual(
      readSample('responses/admin-topics.json'),
    );
    expect(readRequests()).toStrictEqual([
      { method: 'GET', url: '/api/admin/topics', body: undefined },
    ]);
  });

  it('should keep what this client does not know, since a save replaces everything', async () => {
    const content = { title: 'Design', summary: '', position: -1, icon: 'key' };
    const document = { id: 'design', revision: 1, isPublished: false, content };
    stubReply({ body: { documents: [document] } });

    await expect(
      fetchDocuments({ collection: ContentCollection.Topics }),
    ).resolves.toStrictEqual([document]);
  });

  it('should load a draft that holds what a lesson cannot be published with', async () => {
    const lesson = readSample(
      'responses/admin-lesson.json',
    ) as ContentDocuments[ContentCollection.Lessons];
    const [activity] = lesson.content.activities;
    const diagram = {
      tables: [],
      relationships: [{ from: 'A', to: 'B', cardinality: 'one-to-many' }],
    };
    const draft = {
      ...lesson,
      isPublished: false,
      content: {
        ...lesson.content,
        activities: [
          {
            ...activity,
            exercise: {
              kind: ExerciseKind.Diagram,
              solution: diagram,
              given: diagram,
              decoyTables: [],
              decoyColumns: [],
              showsGaps: false,
            },
          },
        ],
      },
    };
    stubReply({ body: { documents: [draft] } });

    await expect(
      fetchDocuments({ collection: ContentCollection.Lessons }),
    ).resolves.toStrictEqual([draft]);
  });

  it('should load a draft that holds what an exam cannot be published with', async () => {
    const exam = readSample(
      'responses/admin-exam.json',
    ) as ContentDocuments[ContentCollection.Exams];
    const [question] = exam.content.questions;
    const draft = {
      ...exam,
      isPublished: false,
      content: {
        ...exam.content,
        kind: 'QUIZ',
        questions: [{ ...question, exercise: null, timeLimit: 30 }],
      },
    };
    stubReply({ body: { documents: [draft] } });

    await expect(
      fetchDocuments({ collection: ContentCollection.Exams }),
    ).resolves.toStrictEqual([draft]);
  });

  it('should not send a load that was cancelled', async () => {
    const readRequests = stubReply();

    const reply = fetchDocuments({
      collection: ContentCollection.Topics,
      signal: AbortSignal.abort(),
    });

    await expect(reply).rejects.toHaveProperty('name', 'AbortError');
    expect(readRequests()).toStrictEqual([]);
  });
});
