import type { ErrorOf, ExamContent, TopicDocument } from 'modules/admin/types';

export interface ExamFieldsProps {
  value: ExamContent;
  onChange: (value: ExamContent) => void;
  errorOf: ErrorOf;
  topics: TopicDocument[];
  /** Whether a topic exam has to keep its topic while that one exists. */
  isTopicLocked: boolean;
}
