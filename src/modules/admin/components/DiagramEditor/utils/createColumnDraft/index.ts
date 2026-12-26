import createId from 'common/utils/createId';
import type { ColumnDraft } from 'modules/admin/components/DiagramEditor/types';

/**
 * Makes an empty column that learners have to find.
 *
 * @example
 * ```ts
 * createColumnDraft() // { id: '3f…', name: '', isPrimaryKey: false, … }
 * ```
 */
export default function createColumnDraft(): ColumnDraft {
  return {
    id: createId(),
    name: '',
    isPrimaryKey: false,
    isForeignKey: false,
  };
}
