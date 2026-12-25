import { CONTROL_KEY } from 'modules/exercise/keys';
import * as locales from 'modules/exercise/locales';
import type { AnswerProblem, FoundProblems } from 'modules/exercise/types';
import getAllowedNames from 'modules/exercise/utils/getAllowedNames';
import type { FindTableProblemsParams } from './types';

/** Checks the names of tables and columns as the server does. */
export default function findTableProblems({
  exercise,
  tables,
}: FindTableProblemsParams): FoundProblems {
  const allowed = getAllowedNames(exercise);
  const unfit: AnswerProblem[] = [];
  const empty: AnswerProblem[] = [];
  const names = tables.map((table) => table.name);
  tables.forEach(({ name, columns }, table) => {
    const label = locales.TABLE_LABEL({ name, position: table + 1 });
    const control = CONTROL_KEY.tableName(table);
    if (!name) {
      empty.push({ control, message: locales.TABLE_NAME_EMPTY(table + 1) });
    } else if (!allowed.tables.includes(name)) {
      unfit.push({ control, message: locales.TABLE_NOT_OFFERED(name) });
    } else if (names.indexOf(name) < table) {
      unfit.push({ control, message: locales.TABLE_REPEATED(name) });
    }
    const columnNames = columns.map((column) => column.name);
    columnNames.forEach((text, column) => {
      const control = CONTROL_KEY.column({ table, column });
      const named = { table: label, column: text };
      if (!text) {
        const position = column + 1;
        const message = locales.COLUMN_NAME_EMPTY({ table: label, position });
        empty.push({ control, message });
      } else if (!allowed.columns.includes(text)) {
        unfit.push({ control, message: locales.COLUMN_NOT_OFFERED(named) });
      } else if (columnNames.indexOf(text) < column) {
        unfit.push({ control, message: locales.COLUMN_REPEATED(named) });
      }
    });
  });
  return { unfit, empty };
}
