import { describe, expect, it } from 'vitest';
import { Cardinality, ExerciseKind } from 'modules/api/constants';
import type {
  Column,
  Diagram,
  ExerciseOf,
  Relationship,
  Table,
} from 'modules/api/types';
import fitDiagram from '.';

const column = (name: string, isPrimaryKey = false): Column => ({
  name,
  isPrimaryKey,
  isForeignKey: false,
});
const table = (name: string, ...columns: Column[]): Table => ({
  name,
  columns,
});
const relate = (from: string, to: string): Relationship => ({
  from,
  to,
  cardinality: Cardinality.OneToMany,
});
const gap: Relationship = { from: '', to: '', cardinality: '' };
const guest = table('guest', column('guest_id', true), column(''));
const gaps: ExerciseOf<ExerciseKind.Diagram> = {
  kind: ExerciseKind.Diagram,
  start: {
    tables: [guest, table('', column(''))],
    relationships: [gap],
  },
  tables: ['stay'],
  columns: ['name', 'stay_id'],
  showsGaps: true,
};
const open: ExerciseOf<ExerciseKind.Diagram> = {
  ...gaps,
  start: {
    tables: [table('guest', column('guest_id', true))],
    relationships: [relate('guest', 'stay')],
  },
  showsGaps: false,
};
const filled: Diagram = {
  tables: [
    table('guest', column('guest_id', true), column('name', true)),
    table('stay', column('stay_id')),
  ],
  relationships: [relate('guest', 'stay')],
};
const unfinished: Diagram = {
  tables: [
    table('guest', column('guest_id', true)),
    table('', column('')),
    table(''),
  ],
  // NOTE: No table is called stay here, as after one was renamed.
  relationships: [relate('guest', 'stay'), relate('stay', 'guest'), gap],
};

describe('fitDiagram()', () => {
  it.each`
    condition            | exercise | diagram
    ${'filled gaps'}     | ${gaps}  | ${filled}
    ${'unfinished work'} | ${open}  | ${unfinished}
  `(
    'should give back $condition of an unchanged exercise',
    ({ exercise, diagram }) => {
      expect(fitDiagram({ exercise, diagram })).toEqual(diagram);
    },
  );

  it('should empty only the texts that are not offered any more', () => {
    const fitted = fitDiagram({
      exercise: { ...gaps, tables: ['room'], columns: ['stay_id'] },
      diagram: filled,
    });

    expect(fitted).toEqual({
      tables: [
        table('guest', column('guest_id', true), column('', true)),
        table('', column('stay_id')),
      ],
      relationships: [relate('guest', '')],
    });
  });

  it('should empty gaps that hold names which are only given', () => {
    const fitted = fitDiagram({
      exercise: gaps,
      diagram: {
        tables: [
          table('guest', column('guest_id', true), column('guest_id')),
          table('guest', column('guest_id')),
        ],
        relationships: [relate('guest', 'guest')],
      },
    });

    expect(fitted).toEqual({
      tables: [
        table('guest', column('guest_id', true), column('')),
        table('', column('')),
      ],
      relationships: [relate('guest', 'guest')],
    });
  });

  it('should empty lost columns and drop added parts left without any text', () => {
    const fitted = fitDiagram({
      exercise: open,
      diagram: {
        tables: [
          table('guest', column('guest_id', true), column('phone', true)),
          table('room', column('phone')),
          table('room', column('name')),
        ],
        relationships: [
          relate('guest', 'stay'),
          relate('room', 'room'),
          relate('guest', 'room'),
        ],
      },
    });

    expect(fitted).toEqual({
      tables: [
        table('guest', column('guest_id', true), column('', true)),
        table('', column('name')),
      ],
      relationships: [relate('guest', 'stay'), relate('guest', '')],
    });
    expect(
      fitDiagram({ exercise: open, diagram: fitted as Diagram }),
    ).toStrictEqual(fitted);
  });

  it('should keep a column that is not given any more as the learner’s', () => {
    const fitted = fitDiagram({
      exercise: {
        ...open,
        start: { tables: [table('guest')], relationships: [] },
        columns: ['guest_id', 'name', 'stay_id'],
      },
      diagram: filled,
    });

    expect(fitted).toEqual(filled);
  });

  it.each`
    condition                         | exercise                                                                                                 | diagram
    ${'a given table was renamed'}    | ${{ ...open, start: { tables: [table('person', column('guest_id', true))], relationships: [] } }}        | ${filled}
    ${'a given column was corrected'} | ${{ ...open, start: { tables: [table('guest', column('guest_ID', true))], relationships: [] } }}         | ${filled}
    ${'a given mark was added'}       | ${{ ...open, start: { tables: [table('guest', column('name'), column('', true))], relationships: [] } }} | ${filled}
    ${'a given relationship changed'} | ${{ ...open, start: { tables: [], relationships: [relate('stay', 'guest')] } }}                          | ${filled}
    ${'a gap column is new'}          | ${gaps}                                                                                                  | ${{ ...filled, tables: [filled.tables[0], table('stay')] }}
    ${'a gap relationship is gone'}   | ${gaps}                                                                                                  | ${{ ...filled, relationships: [] }}
  `('should not keep an answer when $condition', ({ exercise, diagram }) => {
    expect(fitDiagram({ exercise, diagram })).toBeUndefined();
  });
});
