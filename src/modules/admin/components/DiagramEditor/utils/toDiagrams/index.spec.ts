import { describe, expect, it } from 'vitest';
import type {
  ColumnDraft,
  RelationshipDraft,
  TableDraft,
} from 'modules/admin/components/DiagramEditor/types';

describe('toDiagrams()', async () => {
  const { default: toDiagrams } = await import('.');

  const marks = { isPrimaryKey: true, isForeignKey: false };
  const column = (name: string, given?: ColumnDraft['given']): ColumnDraft => ({
    id: name,
    name,
    ...marks,
    given,
  });
  const table = (id: string, part: Partial<TableDraft>): TableDraft => ({
    id,
    name: id,
    columns: [],
    ...part,
  });
  const givenTable = (id: string, isGiven: boolean) =>
    table(id, { given: isGiven ? { name: id, columns: [] } : undefined });
  const nothing = { tables: [], relationships: [] };
  const saved = { solution: nothing, given: nothing };
  const relationship: RelationshipDraft = {
    id: 'r',
    from: 'a',
    to: 'b',
    cardinality: 'ONE_TO_ONE',
    given: { from: 'a', to: 'b', cardinality: 'ONE_TO_ONE' },
  };

  it('should give the given columns of the given tables only', () => {
    const columns = [column('id', { name: 'id', ...marks }), column('name')];

    const { solution, given } = toDiagrams(
      {
        tables: [
          table('a', { given: { name: 'a', columns: [] }, columns }),
          table('b', { columns }),
        ],
        relationships: [],
      },
      saved,
    );

    expect(solution.tables).toEqual(
      ['a', 'b'].map((name) => ({
        name,
        columns: [
          { name: 'id', ...marks },
          { name: 'name', ...marks },
        ],
      })),
    );
    expect(given.tables).toEqual([
      { name: 'a', columns: [{ name: 'id', ...marks }] },
    ]);
  });

  it.each([
    [true, true, 1],
    [true, false, 0],
    [false, true, 0],
  ])(
    'should give a relationship when its tables are given: %s and %s',
    (isFromGiven, isToGiven, count) => {
      const { solution, given } = toDiagrams(
        {
          tables: [givenTable('a', isFromGiven), givenTable('b', isToGiven)],
          relationships: [relationship],
        },
        saved,
      );

      expect(solution.relationships).toEqual([
        { from: 'a', to: 'b', cardinality: 'ONE_TO_ONE' },
      ]);
      expect(given.relationships).toHaveLength(count);
    },
  );

  it('should call what is given as it is called now', () => {
    const { given } = toDiagrams(
      {
        tables: [
          table('new', {
            given: { name: 'old', columns: [] },
            columns: [column('new', { name: 'old', ...marks })],
          }),
        ],
        relationships: [
          {
            ...relationship,
            from: 'new',
            to: 'new',
            cardinality: 'ONE_TO_ONE',
            given: { from: 'old', to: 'old', cardinality: 'ONE_TO_MANY' },
          },
        ],
      },
      saved,
    );

    expect(given.tables).toEqual([
      { name: 'new', columns: [{ name: 'new', ...marks }] },
    ]);
    expect(given.relationships).toEqual([
      { from: 'new', to: 'new', cardinality: 'ONE_TO_ONE' },
    ]);
  });

  it('should keep a relationship that is not given to itself', () => {
    const { given } = toDiagrams(
      {
        tables: [givenTable('a', true), givenTable('b', true)],
        relationships: [{ ...relationship, given: undefined }],
      },
      saved,
    );

    expect(given.relationships).toEqual([]);
  });

  it('should empty the place of a table that is gone', () => {
    const { solution } = toDiagrams(
      {
        tables: [table('b', {})],
        relationships: [relationship],
      },
      saved,
    );

    expect(solution.relationships).toEqual([
      { from: '', to: 'b', cardinality: 'ONE_TO_ONE' },
    ]);
  });
});
