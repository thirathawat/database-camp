import type { ColumnDraft } from 'modules/admin/components/DiagramEditor/types';
import type { PartFieldsProps } from 'modules/admin/components/PartList/types';
import type { ErrorOf } from 'modules/admin/types';

export interface ColumnFieldsProps extends PartFieldsProps<ColumnDraft> {
  /** Whether learners see the table from the start. */
  canGive: boolean;
  errorOf: ErrorOf;
}
