import type { ContentCollection } from 'modules/api/constants';
import type { ContentDocuments } from 'modules/api/types';
import getDocumentSchema from 'modules/api/utils/getDocumentSchema';
import sendRequest from 'modules/api/utils/sendRequest';
import type { WithdrawDocumentParams } from './types';

/**
 * Hides a lesson or exam from learners. It can be published again. Topics have no such state.
 *
 * @returns The document with its new revision
 * @throws {ApiError} When the server refuses or does not reply
 *
 * @example
 * ```ts
 * const draft = await withdrawDocument({
 *   collection: ContentCollection.Lessons,
 *   documentId: lesson.id,
 *   revision: lesson.revision,
 * })
 * ```
 */
export default function withdrawDocument<Collection extends ContentCollection>({
  collection,
  documentId,
  revision,
}: WithdrawDocumentParams<Collection>): Promise<ContentDocuments[Collection]> {
  return sendRequest({
    method: 'DELETE',
    path: `/admin/${collection}/${encodeURIComponent(documentId)}/publication?revision=${revision}`,
    schema: getDocumentSchema(collection),
  });
}
