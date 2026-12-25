import { describe, expect, it } from 'vitest';
import { ExerciseKind } from 'modules/api/constants';
import getAllowedNames from '.';

describe('getAllowedNames()', () => {
  it('should allow the names to choose from and the given ones', () => {
    const allowed = getAllowedNames({
      kind: ExerciseKind.Diagram,
      start: {
        tables: [
          {
            name: 'guest',
            columns: [
              { name: 'guest_id', isPrimaryKey: false, isForeignKey: false },
              { name: '', isPrimaryKey: false, isForeignKey: false },
            ],
          },
          { name: '', columns: [] },
        ],
        relationships: [],
      },
      tables: ['stay'],
      columns: ['phone', 'guest_id'],
      showsGaps: true,
    });

    expect(allowed).toEqual({
      tables: ['stay', 'guest'],
      columns: ['phone', 'guest_id'],
    });
  });
});
