import sendRequest from 'modules/api/utils/sendRequest';
import type { DeleteDocumentParams } from './types';

/**
 * Deletes a document for good.
 *
 * @throws {ApiError} When the server refuses or does not reply
 *
 * @example
 * ```ts
 * await deleteDocument({
 *   collection: ContentCollection.Topics,
 *   documentId: topic.id,
 *   revision: topic.revision,
 * })
 * ```
 */
export default function deleteDocument({
  collection,
  documentId,
  revision,
}: DeleteDocumentParams): Promise<void> {
  return sendRequest({
    method: 'DELETE',
    path: `/admin/${collection}/${encodeURIComponent(documentId)}?revision=${revision}`,
  });
}
