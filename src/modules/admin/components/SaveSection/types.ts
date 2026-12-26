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
}
