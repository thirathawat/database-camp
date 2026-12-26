import type { ErrorOf, ExamQuestion, TopicDocument } from 'modules/admin/types';

export interface QuestionFieldsProps {
  /** Starts the `name` of each field. */
  path: string;
  value: ExamQuestion;
  /** What it can be about. Absent when its exam has no topic for each one. */
  topics?: TopicDocument[];
  onChange: (question: ExamQuestion) => void;
  errorOf: ErrorOf;
}
