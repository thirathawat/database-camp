import type { DocumentEditor } from 'modules/admin/hooks/useDocumentEditor/types';

export interface ProblemSummaryProps {
  /** Each refusal of the document takes the focus. */
  editor: Pick<DocumentEditor, 'problems' | 'refusalCount' | 'refusedAction'>;
  /** The page of the part with a path, when it is not always this one. */
  toPage?: (path: string) => string;
}
