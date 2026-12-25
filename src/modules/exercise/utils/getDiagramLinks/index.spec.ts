import { describe, expect, it } from 'vitest';
import { Cardinality } from 'modules/api/constants';
import getDiagramLinks from '.';

const tables = [
  { name: 'guest', columns: [] },
  { name: 'stay', columns: [] },
];

describe('getDiagramLinks()', () => {
  it.each`
    cardinality       | ends
    ${'ONE_TO_ONE'}   | ${[false, false]}
    ${'ONE_TO_MANY'}  | ${[false, true]}
    ${'MANY_TO_MANY'} | ${[true, true]}
    ${''}             | ${[]}
  `(
    'should say which ends are many for $cardinality',
    ({ cardinality, ends }) => {
      const links = getDiagramLinks({
        tables,
        relationships: [{ from: 'stay', to: 'guest', cardinality }],
      });

      expect(links).toEqual([{ from: 1, to: 0, isMany: ends }]);
    },
  );

  it('should leave out a relationship without both tables', () => {
    const links = getDiagramLinks({
      tables,
      relationships: [
        { from: 'guest', to: '', cardinality: Cardinality.OneToOne },
        { from: 'room', to: 'guest', cardinality: Cardinality.OneToOne },
      ],
    });

    expect(links).toEqual([]);
  });
});
