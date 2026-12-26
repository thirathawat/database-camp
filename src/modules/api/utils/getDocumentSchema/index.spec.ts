import { describe, expect, it } from 'vitest';
import {
  ContentCollection,
  LESSON_DOCUMENT_SCHEMA,
  TOPIC_DOCUMENT_SCHEMA,
} from 'modules/api/constants';

describe('getDocumentSchema()', async () => {
  const { default: getDocumentSchema } = await import('.');

  it.each([
    [ContentCollection.Topics, TOPIC_DOCUMENT_SCHEMA],
    [ContentCollection.Lessons, LESSON_DOCUMENT_SCHEMA],
  ])('should give the schema of %s', (collection, schema) => {
    expect(getDocumentSchema(collection)).toBe(schema);
  });
});
