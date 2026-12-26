import type { DocumentEditor } from 'modules/admin/hooks/useDocumentEditor/types';
import type { ErrorOf, TopicDocument } from 'modules/admin/types';
import type { ContentCollection } from 'modules/api/constants';

/** An exam that is being edited, with what its pages need around it. */
export interface ExamEditing {
  editor: DocumentEditor<ContentCollection.Exams>;
  topics: TopicDocument[];
  /**
   * Whether it is known to have been published once. The server also knows of
   * times before the page was opened, and says so only when it refuses.
   */
  wasPublished: boolean;
  errorOf: ErrorOf;
  /** Takes the admin back to the list once the exam is deleted. */
  onDelete: () => void;
}
