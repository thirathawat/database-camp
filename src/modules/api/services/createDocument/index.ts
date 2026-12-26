import type { ContentCollection } from 'modules/api/constants';
import type { ContentDocuments } from 'modules/api/types';
import getDocumentSchema from 'modules/api/utils/getDocumentSchema';
import sendRequest from 'modules/api/utils/sendRequest';
import type { CreateDocumentParams } from './types';

/**
 * Creates a document with an ID from the server. Sending it again after a
 * request without a reply can create a second one.
 *
 * @throws {ApiError} When the server refuses or does not reply
 *
 * @example
 * ```ts
 * const topic = await createDocument({
 *   collection: ContentCollection.Topics,
 *   content: { title: 'Design', summary: '', position: 1 },
 * })
 * ```
 */
export default function createDocument<Collection extends ContentCollection>({
  collection,
  content,
}: CreateDocumentParams<Collection>): Promise<ContentDocuments[Collection]> {
  return sendRequest({
    method: 'POST',
    path: `/admin/${collection}`,
    body: { content },
    schema: getDocumentSchema(collection),
  });
}
