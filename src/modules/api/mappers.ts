import type { GenericSchema } from 'valibot';
import {
  ContentCollection,
  EXAM_DOCUMENT_SCHEMA,
  LESSON_DOCUMENT_SCHEMA,
  TOPIC_DOCUMENT_SCHEMA,
} from './constants';
import type { ContentDocuments } from './types';

export const DOCUMENT_SCHEMA_MAPPER: {
  [Collection in ContentCollection]: GenericSchema<
    unknown,
    ContentDocuments[Collection]
  >;
} = {
  [ContentCollection.Topics]: TOPIC_DOCUMENT_SCHEMA,
  [ContentCollection.Lessons]: LESSON_DOCUMENT_SCHEMA,
  [ContentCollection.Exams]: EXAM_DOCUMENT_SCHEMA,
};
