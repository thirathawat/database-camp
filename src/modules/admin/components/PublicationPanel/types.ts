import type { DocumentEditor } from 'modules/admin/hooks/useDocumentEditor/types';

export interface PublicationPanelProps {
  editor: Pick<
    DocumentEditor,
    'collection' | 'hasChanges' | 'isSaving' | 'setPublished'
  > & {
    saved: {
      revision: number;
      isPublished: boolean;
      content: { title: string };
    };
  };
  /** What else comes with publishing it, or with changing it while it is. */
  note?: string;
}

/** The texts of one state; those that take a name get that of the document. */
export interface PublicationTexts {
  state: (name: string) => string;
  /** The button that leads to the other state. */
  action: (name: string) => string;
  working: string;
  unconfirmed: string;
  /** Said once this state was reached. */
  changed: (name: string) => string;
}
