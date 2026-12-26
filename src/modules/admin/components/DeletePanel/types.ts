import type { DocumentEditor } from 'modules/admin/hooks/useDocumentEditor/types';

export interface DeletePanelProps {
  editor: Pick<DocumentEditor, 'collection' | 'remove'> & {
    saved: { revision: number; content: { title: string } };
  };
  /** What goes with it, or why it has to stay. */
  note: string;
  /** Whether it has to stay, for the reason in `note`. */
  isKept?: boolean;
  /** Called once it is gone. */
  onDelete: () => void;
}
