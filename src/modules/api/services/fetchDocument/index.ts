import type { ContentCollection } from 'modules/api/constants';
import { DOCUMENT_SCHEMA_MAPPER } from 'modules/api/mappers';
import type { ContentDocuments } from 'modules/api/types';
import sendRequest from 'modules/api/utils/sendRequest';
import type { FetchDocumentParams } from './types';

/**
 * Loads one document for an admin.
 *
 * @throws {ApiError} When it could not be loaded
 *
 * @example
 * ```ts
 * const topic = await fetchDocument({
 *   collection: ContentCollection.Topics,
 *   documentId: 'design',
 *   signal,
 * })
 * ```
 */
export default function fetchDocument<Collection extends ContentCollection>({
  collection,
  documentId,
  signal,
}: FetchDocumentParams<Collection>): Promise<ContentDocuments[Collection]> {
  return sendRequest({
    method: 'GET',
    path: `/admin/${collection}/${encodeURIComponent(documentId)}`,
    signal,
    schema: DOCUMENT_SCHEMA_MAPPER[collection],
  });
}
