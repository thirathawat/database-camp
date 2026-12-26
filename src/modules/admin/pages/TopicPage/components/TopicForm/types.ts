import type { ContentCollection } from 'modules/api/constants';
import type { ContentDocuments } from 'modules/api/types';

export interface TopicFormProps {
  topic: ContentDocuments[ContentCollection.Topics];
}
