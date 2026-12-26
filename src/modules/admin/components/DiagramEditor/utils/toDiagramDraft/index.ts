import type {
  AuthoredDiagrams,
  AuthoredRelationship,
  DiagramDraft,
} from 'modules/admin/components/DiagramEditor/types';
import { Cardinality } from 'modules/api/constants';

/**
 * Reads diagrams, which tell their tables apart by name, into a draft that
 * does so by ID. The same diagrams get the same IDs.
 *
 * @example
 * ```ts
 * toDiagramDraft({ solution, given }).tables[0] // { id: 'table-0', … }
 * ```
 */
export default function toDiagramDraft({
  solution,
  given,
}: AuthoredDiagrams): DiagramDraft {
  const takeGivenTable = createTaker(given.tables);
  const tables = solution.tables.map((table, index) => {
    const givenTable = takeGivenTable(({ name }) => name === table.name);
    const takeGivenColumn = createTaker(givenTable?.columns ?? []);
    return {
      ...table,
      id: `table-${index}`,
      given: givenTable,
      columns: table.columns.map((column, at) => ({
        ...column,
        id: `column-${at}`,
        given: takeGivenColumn(({ name }) => name === column.name),
      })),
    };
  });
  const takeGivenRelationship = createTaker(given.relationships);
  const toId = (name: string) =>
    (name && tables.find((table) => table.name === name)?.id) || '';

  return {
    tables,
    relationships: solution.relationships.map((relationship, index) => ({
      ...relationship,
      id: `relationship-${index}`,
      from: toId(relationship.from),
      to: toId(relationship.to),
      given: takeGivenRelationship((other) =>
        isSameRelationship(other, relationship),
      ),
    })),
  };
}

/** Finds given parts, each once, so that an equal one is not given too. */
function createTaker<Part>(parts: Part[]) {
  const left = [...parts];
  return (isWanted: (part: Part) => boolean): Part | undefined => {
    const index = left.findIndex(isWanted);
    return index < 0 ? undefined : left.splice(index, 1)[0];
  };
}

/** Only one-to-many has a direction. */
function isSameRelationship(
  a: AuthoredRelationship,
  b: AuthoredRelationship,
): boolean {
  return (
    a.cardinality === b.cardinality &&
    ((a.from === b.from && a.to === b.to) ||
      (a.cardinality !== Cardinality.OneToMany.toString() &&
        a.from === b.to &&
        a.to === b.from))
  );
}
