import type {
  RelationshipDraft,
  TableDraft,
} from 'modules/admin/components/DiagramEditor/types';
import type { PartFieldsProps } from 'modules/admin/components/PartList/types';
import type { ErrorOf } from 'modules/admin/types';

export interface RelationshipFieldsProps extends PartFieldsProps<RelationshipDraft> {
  /** The tables that can be related. */
  tables: TableDraft[];
  errorOf: ErrorOf;
}
