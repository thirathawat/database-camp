import type { ContentCollection } from 'modules/api/constants';

export interface WithdrawDocumentParams<Collection extends ContentCollection> {
  collection: Collection;
  documentId: string;
  /** The one that was read; the server refuses when there is a newer one. */
  revision: number;
}
