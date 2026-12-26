import type { ExamDocument, TopicDocument } from 'modules/admin/types';

export interface ExamEditorProps {
  exam: ExamDocument;
  topics: TopicDocument[];
}
