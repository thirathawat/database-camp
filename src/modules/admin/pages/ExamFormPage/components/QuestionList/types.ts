import type { ExamQuestion, TopicDocument } from 'modules/admin/types';

export interface QuestionListProps {
  examId: string;
  /** The kind of the exam. */
  kind: string;
  topics: TopicDocument[];
  questions: ExamQuestion[];
  /** What is wrong with the list as a whole. */
  errorMessage?: string;
  onChange: (questions: ExamQuestion[]) => void;
}
