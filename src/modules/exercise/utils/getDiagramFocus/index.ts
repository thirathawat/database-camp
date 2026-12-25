import { CONTROL_KEY } from 'modules/exercise/keys';
import getEarlierPlaces from 'modules/exercise/utils/getEarlierPlaces';
import type { GetDiagramFocusParams } from './types';

/**
 * Says where the focus goes after a change: to a new part, or after a removal
 * to the part before it or the button that adds.
 *
 * @returns The controls to try, in order; none when the focus stays
 */
export default function getDiagramFocus({
  diagram,
  change,
}: GetDiagramFocusParams): string[] {
  switch (change.type) {
    case 'addTable':
      return [CONTROL_KEY.table(diagram.tables.length)];
    case 'removeTable':
      return [
        ...getEarlierPlaces(change.table).map(CONTROL_KEY.table),
        CONTROL_KEY.addTable,
      ];
    case 'addColumn': {
      const { table } = change;
      const column = diagram.tables[table]?.columns.length ?? 0;
      return [CONTROL_KEY.column({ table, column })];
    }
    case 'removeColumn': {
      const { table } = change;
      const columns = getEarlierPlaces(change.column).map((column) =>
        CONTROL_KEY.column({ table, column }),
      );
      return [...columns, CONTROL_KEY.addColumn(table)];
    }
    case 'addRelationship':
      return [CONTROL_KEY.relationship(diagram.relationships.length)];
    case 'removeRelationship':
      return [
        ...getEarlierPlaces(change.relationship).map(CONTROL_KEY.relationship),
        CONTROL_KEY.addRelationship,
      ];
    default:
      return [];
  }
}
