import type { GenericSchema } from 'valibot';
import type { ContentCollection } from 'modules/api/constants';
import { DOCUMENT_SCHEMA_MAPPER } from 'modules/api/mappers';
import type { ContentDocuments } from 'modules/api/types';

/**
 * Gives the schema of the documents of a collection, with the type that belongs
 * to it when the collection is a parameter.
 *
 * @example
 * ```ts
 * getDocumentSchema(ContentCollection.Topics)
 * ```
 */
export default function getDocumentSchema<Collection extends ContentCollection>(
  collection: Collection,
): GenericSchema<unknown, ContentDocuments[Collection]> {
  return DOCUMENT_SCHEMA_MAPPER[collection];
}
