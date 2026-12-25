import { describe, expect, it } from 'vitest';
import { ExerciseKind } from 'modules/api/constants';
import getAllowedColumns from '.';

describe('getAllowedColumns()', () => {
  it('should allow the word bank and the given columns once each', () => {
    const allowed = getAllowedColumns({
      kind: ExerciseKind.FunctionalDependencies,
      dependencies: [{ determinants: ['guest_id', ''], dependent: 'name' }],
      wordBank: ['name', 'stay_date'],
      showsGaps: true,
    });

    expect(allowed).toEqual(['name', 'stay_date', 'guest_id']);
  });
});
