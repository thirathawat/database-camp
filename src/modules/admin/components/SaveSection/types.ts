import type { DocumentEditor } from 'modules/admin/hooks/useDocumentEditor/types';

export interface SaveSectionProps {
  editor: Pick<
    DocumentEditor,
    | 'collection'
    | 'hasChanges'
    | 'isSaving'
    | 'problem'
    | 'hasConflict'
    | 'notice'
    | 'openLatest'
  >;
  /** Whether it stays in view while something is not saved. */
  isSticky?: boolean;
}
