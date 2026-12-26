import type { ContentCollection } from 'modules/api/constants';
import type { ContentDocuments } from 'modules/api/types';

export interface SaveDocumentParams<Collection extends ContentCollection> {
  collection: Collection;
  documentId: string;
  /** The one that was read; the server refuses when there is a newer one. */
  revision: number;
  content: ContentDocuments[Collection]['content'];
}
