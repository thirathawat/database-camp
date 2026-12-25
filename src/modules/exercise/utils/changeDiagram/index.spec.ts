import { describe, expect, it } from 'vitest';
import { Cardinality } from 'modules/api/constants';
import type { Diagram } from 'modules/api/types';
import changeDiagram from '.';

const column = { name: 'id', isPrimaryKey: false, isForeignKey: false };
const emptyColumn = { name: '', isPrimaryKey: false, isForeignKey: false };
const link = {
  from: 'guest',
  to: 'stay',
  cardinality: Cardinality.OneToMany,
};
const diagram: Diagram = {
  tables: [
    { name: 'guest', columns: [column] },
    { name: 'stay', columns: [] },
  ],
  relationships: [link],
};

describe('changeDiagram()', () => {
  it('should add an empty table', () => {
    const changed = changeDiagram({ diagram, change: { type: 'addTable' } });

    expect(changed.tables).toEqual([
      ...diagram.tables,
      { name: '', columns: [] },
    ]);
  });

  it('should rename a table and keep the relationships to the old name', () => {
    const changed = changeDiagram({
      diagram,
      change: { type: 'renameTable', table: 0, name: 'room' },
    });

    expect(changed.tables[0]).toEqual({ name: 'room', columns: [column] });
    expect(changed.relationships).toEqual([link]);
  });

  it('should empty the places of a removed table', () => {
    const changed = changeDiagram({
      diagram,
      change: { type: 'removeTable', table: 0 },
    });

    expect(changed).toEqual({
      tables: [{ name: 'stay', columns: [] }],
      relationships: [{ ...link, from: '' }],
    });
  });

  it('should keep the places while another table has the removed name', () => {
    const changed = changeDiagram({
      diagram: {
        ...diagram,
        tables: [...diagram.tables, { name: 'stay', columns: [] }],
      },
      change: { type: 'removeTable', table: 2 },
    });

    expect(changed).toEqual(diagram);
  });

  it('should add, change and remove a column of one table', () => {
    const added = changeDiagram({
      diagram,
      change: { type: 'addColumn', table: 1 },
    });
    const changed = changeDiagram({
      diagram: added,
      change: {
        type: 'changeColumn',
        table: 1,
        column: 0,
        value: { ...column, isForeignKey: true },
      },
    });
    const removed = changeDiagram({
      diagram: changed,
      change: { type: 'removeColumn', table: 1, column: 0 },
    });

    expect(added.tables[1]?.columns).toEqual([emptyColumn]);
    expect(changed.tables[1]?.columns).toEqual([
      { ...column, isForeignKey: true },
    ]);
    expect(removed).toEqual(diagram);
  });

  it('should add, change and remove a relationship', () => {
    const added = changeDiagram({
      diagram,
      change: { type: 'addRelationship' },
    });
    const changed = changeDiagram({
      diagram: added,
      change: {
        type: 'changeRelationship',
        relationship: 1,
        value: { ...link, from: 'stay' },
      },
    });
    const removed = changeDiagram({
      diagram: changed,
      change: { type: 'removeRelationship', relationship: 0 },
    });

    expect(added.relationships[1]).toEqual({
      from: '',
      to: '',
      cardinality: '',
    });
    expect(changed.relationships).toEqual([link, { ...link, from: 'stay' }]);
    expect(removed.relationships).toEqual([{ ...link, from: 'stay' }]);
  });
  it.each`
    part              | change                                             | left
    ${'table'}        | ${{ type: 'removeTable', table: 1 }}               | ${{ tables: ['a', 'c'], columns: ['x', 'y', 'z'], relationships: ['1', '2', '3'] }}
    ${'column'}       | ${{ type: 'removeColumn', table: 0, column: 1 }}   | ${{ tables: ['a', 'b', 'c'], columns: ['x', 'z'], relationships: ['1', '2', '3'] }}
    ${'relationship'} | ${{ type: 'removeRelationship', relationship: 1 }} | ${{ tables: ['a', 'b', 'c'], columns: ['x', 'y', 'z'], relationships: ['1', '3'] }}
  `('should remove only the $part in the middle', ({ change, left }) => {
    const changed = changeDiagram({
      diagram: {
        tables: [
          {
            name: 'a',
            columns: ['x', 'y', 'z'].map((name) => ({ ...column, name })),
          },
          { name: 'b', columns: [] },
          { name: 'c', columns: [] },
        ],
        relationships: ['1', '2', '3'].map((from) => ({ ...link, from })),
      },
      change,
    });

    expect({
      tables: changed.tables.map((table) => table.name),
      columns: changed.tables[0]?.columns.map(({ name }) => name),
      relationships: changed.relationships.map(({ from }) => from),
    }).toEqual(left);
  });
});
