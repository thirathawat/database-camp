import type { TableDraft } from 'modules/admin/components/DiagramEditor/types';
import type { PartFieldsProps } from 'modules/admin/components/PartList/types';
import type { ErrorOf } from 'modules/admin/types';

export interface TableFieldsProps extends PartFieldsProps<TableDraft> {
  canGive: boolean;
  errorOf: ErrorOf;
}
