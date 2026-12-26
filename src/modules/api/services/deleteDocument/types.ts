import type { ContentCollection } from 'modules/api/constants';

export interface DeleteDocumentParams {
  collection: ContentCollection;
  documentId: string;
  /** The one that was read; the server refuses when there is a newer one. */
  revision: number;
}
