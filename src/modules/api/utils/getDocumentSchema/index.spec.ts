import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'valibot';
import { describe, expect, it } from 'vitest';
import {
  ContentCollection,
  EXAM_DOCUMENT_SCHEMA,
  LESSON_DOCUMENT_SCHEMA,
  TOPIC_DOCUMENT_SCHEMA,
} from 'modules/api/constants';

describe('getDocumentSchema()', async () => {
  const { default: getDocumentSchema } = await import('.');

  it.each([
    [ContentCollection.Topics, TOPIC_DOCUMENT_SCHEMA],
    [ContentCollection.Lessons, LESSON_DOCUMENT_SCHEMA],
    [ContentCollection.Exams, EXAM_DOCUMENT_SCHEMA],
  ])('should give the schema of %s', (collection, schema) => {
    expect(getDocumentSchema(collection)).toBe(schema);
  });

  it.each(
    Object.values(ContentCollection).flatMap((collection) =>
      readdirSync(join('content', collection)).map(
        (file) => [collection, file] as const,
      ),
    ),
  )(
    'should keep everything of the starting content: %s/%s',
    (collection, file) => {
      const content: unknown = JSON.parse(
        readFileSync(join('content', collection, file), 'utf8'),
      );
      const document = { id: 'a', revision: 1, isPublished: true, content };

      expect(parse(getDocumentSchema(collection), document)).toEqual(document);
    },
  );
});
