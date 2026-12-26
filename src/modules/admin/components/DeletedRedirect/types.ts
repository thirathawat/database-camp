import type { ContentCollection } from 'modules/api/constants';

export interface DeletedRedirectProps {
  /** Where the document was. */
  collection: ContentCollection;
  /** Its title; empty when it had none. */
  title: string;
}
