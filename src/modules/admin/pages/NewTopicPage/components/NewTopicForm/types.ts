import type { TopicDocument } from 'modules/admin/types';

export interface NewTopicFormProps {
  /** Every topic there is; the new one is offered the place after them. */
  topics: TopicDocument[];
}
