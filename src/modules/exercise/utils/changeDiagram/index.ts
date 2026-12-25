import type { Diagram, Table } from 'modules/api/types';
import { EMPTY_COLUMN } from './constants';
import type { ChangeDiagramParams } from './types';

/**
 * Applies one change of a learner to a diagram.
 *
 * Removing a table empties its places in the relationships, unless another
 * table has the same name. Renaming keeps them as they are, so that stepping
 * through a list of names loses nothing; the old name then shows as gone.
 */
export default function changeDiagram({
  diagram,
  change,
}: ChangeDiagramParams): Diagram {
  const { tables, relationships } = diagram;
  const withTable = (index: number, update: (table: Table) => Table) => ({
    tables: tables.map((table, at) => (at === index ? update(table) : table)),
    relationships,
  });

  switch (change.type) {
    case 'addTable':
      return { tables: [...tables, { name: '', columns: [] }], relationships };
    case 'renameTable':
      return withTable(change.table, (table) => ({
        ...table,
        name: change.name,
      }));
    case 'removeTable': {
      const rest = tables.toSpliced(change.table, 1);
      const removed = tables[change.table]?.name;
      const isGone = !rest.some((table) => table.name === removed);
      const placeOf = (name: string) =>
        isGone && name === removed ? '' : name;
      return {
        tables: rest,
        relationships: relationships.map((value) => ({
          ...value,
          from: placeOf(value.from),
          to: placeOf(value.to),
        })),
      };
    }
    case 'addColumn':
      return withTable(change.table, (table) => ({
        ...table,
        columns: [...table.columns, EMPTY_COLUMN],
      }));
    case 'changeColumn':
      return withTable(change.table, (table) => ({
        ...table,
        columns: table.columns.with(change.column, change.value),
      }));
    case 'removeColumn':
      return withTable(change.table, (table) => ({
        ...table,
        columns: table.columns.toSpliced(change.column, 1),
      }));
    case 'addRelationship':
      return {
        tables,
        relationships: [
          ...relationships,
          { from: '', to: '', cardinality: '' },
        ],
      };
    case 'changeRelationship':
      return {
        tables,
        relationships: relationships.with(change.relationship, change.value),
      };
    case 'removeRelationship':
      return {
        tables,
        relationships: relationships.toSpliced(change.relationship, 1),
      };
  }
}
