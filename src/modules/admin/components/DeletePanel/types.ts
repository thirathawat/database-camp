import type { DocumentEditor } from 'modules/admin/hooks/useDocumentEditor/types';

export interface DeletePanelProps {
  editor: Pick<DocumentEditor, 'collection' | 'remove'> & {
    saved: { revision: number; content: { title: string } };
  };
  /** When it can be deleted, or what goes with it. */
  note: string;
  /** Called once it is gone. */
  onDelete: () => void;
}
