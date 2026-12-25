import type { Diagram } from 'modules/api/types';
import { IS_MANY_MAPPER } from './mappers';
import type { DiagramLink } from './types';

/**
 * Turns the relationships that join two tables of the diagram into links
 * between places.
 */
export default function getDiagramLinks({
  tables,
  relationships,
}: Diagram): DiagramLink[] {
  const names = tables.map((table) => table.name);
  return relationships.flatMap(({ from, to, cardinality }) => {
    const ends = { from: names.indexOf(from), to: names.indexOf(to) };
    if (!from || !to || ends.from < 0 || ends.to < 0) {
      return [];
    }
    const isMany = cardinality ? IS_MANY_MAPPER[cardinality] : [];
    return [{ ...ends, isMany }];
  });
}
