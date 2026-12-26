import type { ContentCollection } from 'modules/api/constants';
import type { ContentDocuments } from 'modules/api/types';

export interface NewTopicFormProps {
  /** Every topic there is; the new one is offered the place after them. */
  topics: ContentDocuments[ContentCollection.Topics][];
}
