import type { GenericSchema } from 'valibot';
import { ContentCollection, TOPIC_DOCUMENT_SCHEMA } from './constants';
import type { ContentDocuments } from './types';

export const DOCUMENT_SCHEMA_MAPPER: {
  [Collection in ContentCollection]: GenericSchema<
    unknown,
    ContentDocuments[Collection]
  >;
} = {
  [ContentCollection.Topics]: TOPIC_DOCUMENT_SCHEMA,
};
