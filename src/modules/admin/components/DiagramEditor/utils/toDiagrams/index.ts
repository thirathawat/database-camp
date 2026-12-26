import type {
  AuthoredColumn,
  AuthoredDiagrams,
  AuthoredRelationship,
  AuthoredTable,
  ColumnDraft,
  DiagramDraft,
  RelationshipDraft,
  TableDraft,
} from 'modules/admin/components/DiagramEditor/types';

/**
 * Writes a draft into the diagrams it was read from, whose other content stays.
 * A column is given only in a given table, and a relationship only between two
 * of them.
 *
 * @example
 * ```ts
 * const { solution, given } = toDiagrams(draft, diagrams)
 * ```
 */
export default function toDiagrams(
  { tables, relationships }: DiagramDraft,
  diagrams: AuthoredDiagrams,
): AuthoredDiagrams {
  const givenTables = tables.filter(({ given }) => given);
  const isInGivenTable = (id: string) =>
    givenTables.some((table) => table.id === id);

  return {
    solution: {
      ...diagrams.solution,
      tables: tables.map(toTable),
      relationships: relationships.map((draft) =>
        toRelationship(draft, tables),
      ),
    },
    given: {
      ...diagrams.given,
      tables: givenTables.map(toGivenTable),
      relationships: relationships
        .filter(
          ({ given, from, to }) =>
            given && isInGivenTable(from) && isInGivenTable(to),
        )
        .map((draft) => toGivenRelationship(draft, tables)),
    },
  };
}

function toTable(draft: TableDraft): AuthoredTable {
  const table: AuthoredTable = {
    ...draft,
    columns: draft.columns.map(toColumn),
  };
  delete table.id;
  delete table.given;
  return table;
}

function toColumn(draft: ColumnDraft): AuthoredColumn {
  const column: AuthoredColumn = { ...draft };
  delete column.id;
  delete column.given;
  return column;
}

function toGivenTable({ given, name, columns }: TableDraft): AuthoredTable {
  return {
    ...given,
    name,
    columns: columns.flatMap((column) =>
      column.given ? [{ ...column.given, name: column.name }] : [],
    ),
  };
}

function toRelationship(
  draft: RelationshipDraft,
  tables: TableDraft[],
): AuthoredRelationship {
  const relationship: AuthoredRelationship = {
    ...draft,
    ...nameEnds(draft, tables),
  };
  delete relationship.id;
  delete relationship.given;
  return relationship;
}

function toGivenRelationship(
  draft: RelationshipDraft,
  tables: TableDraft[],
): AuthoredRelationship {
  return {
    ...draft.given,
    ...nameEnds(draft, tables),
    cardinality: draft.cardinality,
  };
}

function nameEnds({ from, to }: RelationshipDraft, tables: TableDraft[]) {
  const toName = (id: string) =>
    tables.find((table) => table.id === id)?.name ?? '';
  return { from: toName(from), to: toName(to) };
}
