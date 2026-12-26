import { describe, expect, it } from 'vitest';
import toDiagrams from 'modules/admin/components/DiagramEditor/utils/toDiagrams';

describe('toDiagramDraft()', async () => {
  const { default: toDiagramDraft } = await import('.');

  const column = (
    name: string,
    isPrimaryKey = false,
    isForeignKey = false,
  ) => ({
    name,
    isPrimaryKey,
    isForeignKey,
  });
  const link = {
    from: 'course',
    to: 'enrollment',
    cardinality: 'ONE_TO_MANY',
  };
  const solution = {
    tables: [
      { name: 'course', columns: [column('id', true), column('name')] },
      { name: 'enrollment', columns: [column('course_id', true, true)] },
      { name: 'room', columns: [column('id', true)] },
    ],
    relationships: [
      link,
      { from: 'course', to: 'room', cardinality: 'MANY_TO_MANY' },
    ],
  };
  const given = {
    tables: [
      { name: 'course', columns: [column('id', true)] },
      { name: 'enrollment', columns: [column('course_id', true)] },
    ],
    relationships: [link],
  };

  it('should tell the parts apart by ID and mark what is given', () => {
    const { tables, relationships } = toDiagramDraft({ solution, given });

    expect(tables.map(({ id, given }) => [id, given !== undefined])).toEqual([
      ['table-0', true],
      ['table-1', true],
      ['table-2', false],
    ]);
    expect(tables[0]?.columns).toEqual([
      {
        ...column('id', true),
        id: 'column-0',
        given: column('id', true),
      },
      { ...column('name'), id: 'column-1' },
    ]);
    expect(relationships).toMatchObject([
      { from: 'table-0', to: 'table-1', given: link },
      { from: 'table-0', to: 'table-2', given: undefined },
    ]);
  });

  it('should lose nothing, not even a mark that is not given', () => {
    const diagrams = { solution, given };

    expect(toDiagrams(toDiagramDraft(diagrams), diagrams)).toEqual(diagrams);
  });

  it('should keep what the site does not know in every part of a diagram', () => {
    const withNotes = (from: string) => ({
      note: `diagram of ${from}`,
      tables: [
        {
          name: 'course',
          note: `table of ${from}`,
          columns: [{ ...column('id'), note: `column of ${from}` }],
        },
      ],
      relationships: [
        {
          from: 'course',
          to: 'course',
          cardinality: 'ONE_TO_ONE',
          note: `relationship of ${from}`,
        },
      ],
    });
    const diagrams = {
      solution: withNotes('solution'),
      given: withNotes('given'),
    };

    expect(toDiagrams(toDiagramDraft(diagrams), diagrams)).toEqual(diagrams);
  });

  it('should mark one of two parts with the same name as given', () => {
    const { tables } = toDiagramDraft({
      solution: {
        tables: [
          { name: 'course', columns: [column('id'), column('id')] },
          { name: 'course', columns: [column('id')] },
        ],
        relationships: [],
      },
      given: {
        tables: [{ name: 'course', columns: [column('id')] }],
        relationships: [],
      },
    });

    expect(tables.map(({ given }) => given !== undefined)).toEqual([
      true,
      false,
    ]);
    expect(
      tables.map(({ columns }) => columns.map(({ given }) => Boolean(given))),
    ).toEqual([[true, false], [false]]);
  });

  it('should mark one of two equal relationships as given', () => {
    const { relationships } = toDiagramDraft({
      solution: { ...solution, relationships: [link, link] },
      given,
    });

    expect(relationships.map(({ given }) => given !== undefined)).toEqual([
      true,
      false,
    ]);
  });

  it.each([
    ['ONE_TO_MANY', false],
    ['MANY_TO_MANY', true],
  ])(
    'should find a given %s relationship the other way round: %s',
    (cardinality, isGiven) => {
      const { relationships } = toDiagramDraft({
        solution: {
          ...solution,
          relationships: [{ from: 'course', to: 'enrollment', cardinality }],
        },
        given: {
          ...given,
          relationships: [{ from: 'enrollment', to: 'course', cardinality }],
        },
      });

      expect(relationships[0]?.given !== undefined).toBe(isGiven);
    },
  );

  it.each(['', 'gone'])(
    'should relate nothing to a table named "%s"',
    (from) => {
      const { relationships } = toDiagramDraft({
        solution: {
          tables: [{ name: '', columns: [] }],
          relationships: [{ from, to: '', cardinality: '' }],
        },
        given: { tables: [], relationships: [] },
      });

      expect(relationships[0]).toMatchObject({ from: '', to: '' });
    },
  );
});
