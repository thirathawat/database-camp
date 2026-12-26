import type { TopicContent, TopicField } from 'modules/admin/types';

export interface TopicFieldsProps {
  value: TopicContent;
  onChange: (value: TopicContent) => void;
  /** What to show beside a field. */
  errorOf: (field: TopicField) => string | undefined;
  isReadOnly: boolean;
}
