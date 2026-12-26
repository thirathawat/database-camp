import type { ExamDocument, TopicDocument } from 'modules/admin/types';

export interface NewExamFormProps {
  topics: TopicDocument[];
  exams: ExamDocument[];
}

/** The `name` of each field. */
export type NewExamField = 'kind' | 'topicId' | 'title';
