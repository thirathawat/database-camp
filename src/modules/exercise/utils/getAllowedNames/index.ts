import type { ExerciseKind } from 'modules/api/constants';
import type { ExerciseOf } from 'modules/api/types';
import type { AllowedNames } from './types';

/** Every name an answer may hold: the ones to choose from and the given ones. */
export default function getAllowedNames({
  start,
  tables,
  columns,
}: ExerciseOf<ExerciseKind.Diagram>): AllowedNames {
  const givenTables = start.tables.map((table) => table.name);
  const givenColumns = start.tables.flatMap((table) =>
    table.columns.map((column) => column.name),
  );
  return {
    tables: [...new Set([...tables, ...givenTables.filter(Boolean)])],
    columns: [...new Set([...columns, ...givenColumns.filter(Boolean)])],
  };
}
