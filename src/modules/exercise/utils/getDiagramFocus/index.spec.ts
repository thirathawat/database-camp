import { describe, expect, it } from 'vitest';
import type { Diagram } from 'modules/api/types';
import getDiagramFocus from '.';

const diagram: Diagram = {
  tables: [
    { name: 'guest', columns: [] },
    {
      name: 'stay',
      columns: [
        { name: 'a', isPrimaryKey: false, isForeignKey: false },
        { name: 'b', isPrimaryKey: false, isForeignKey: false },
      ],
    },
  ],
  relationships: [
    { from: '', to: '', cardinality: '' },
    { from: '', to: '', cardinality: '' },
  ],
};

describe('getDiagramFocus()', () => {
  it.each`
    change                                             | controls
    ${{ type: 'addTable' }}                            | ${['table-2']}
    ${{ type: 'removeTable', table: 1 }}               | ${['table-0', 'add-table']}
    ${{ type: 'addColumn', table: 1 }}                 | ${['table-1-column-2']}
    ${{ type: 'removeColumn', table: 1, column: 1 }}   | ${['table-1-column-0', 'table-1-add-column']}
    ${{ type: 'addRelationship' }}                     | ${['relationship-2']}
    ${{ type: 'removeRelationship', relationship: 1 }} | ${['relationship-0', 'add-relationship']}
    ${{ type: 'renameTable', table: 0, name: 'room' }} | ${[]}
  `('should lead to $controls after $change.type', ({ change, controls }) => {
    expect(getDiagramFocus({ diagram, change })).toEqual(controls);
  });
});
