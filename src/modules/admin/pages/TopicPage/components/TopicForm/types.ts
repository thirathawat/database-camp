import type { TopicDocument, TopicUse } from 'modules/admin/types';

export interface TopicFormProps {
  topic: TopicDocument;
  /** What refers to it, when that is known. */
  use?: TopicUse;
}
